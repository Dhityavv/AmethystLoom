import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createCommentSchema, isReservedGuestName } from "@/lib/validators";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { extractClientIp, hashIp } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const creationId = searchParams.get("creationId");
  if (!creationId) {
    return NextResponse.json({ error: "Missing creationId" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ comments: [] });
  }

  const { data, error } = await supabase
    .from("public_comments")
    .select("*")
    .eq("creation_id", creationId)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ comments: data ?? [] });
}

export async function POST(req: Request) {
  const admin = createAdminSupabaseClient();
  const supabase = await createServerSupabaseClient();
  if (!admin || !supabase) {
    return NextResponse.json(
      { error: "Database is not configured" },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createCommentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid comment input" },
      { status: 400 }
    );
  }

  const { creationId, parentId, guestName, body, turnstileToken } = parsed.data;
  const ip = extractClientIp(req.headers);

  // 1. Verify Turnstile bot check
  const turnstileOk = await verifyTurnstileToken(turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: "Anti-spam verification failed. Please try again." },
      { status: 403 }
    );
  }

  // 2. Check IP-hash rate limit (max 3 comments per 5 minutes)
  const ipHash = hashIp(ip);
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("comments")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", fiveMinutesAgo);

  if ((count ?? 0) >= 3) {
    return NextResponse.json(
      { error: "Too many comments. Please wait a few minutes before posting again." },
      { status: 429 }
    );
  }

  // 3. Verify creation exists and is published
  const { data: creation } = await admin
    .from("creations")
    .select("id, status")
    .eq("id", creationId)
    .single();

  if (!creation || creation.status !== "published") {
    return NextResponse.json({ error: "Creation not found" }, { status: 404 });
  }

  // 4. Determine identity: logged-in creator/admin OR guest without login
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let authorUserId: string | null = null;
  let finalGuestName: string | null = null;

  if (user) {
    authorUserId = user.id;
  } else {
    if (!guestName) {
      return NextResponse.json(
        { error: "Please enter a nickname to comment" },
        { status: 400 }
      );
    }
    if (isReservedGuestName(guestName)) {
      return NextResponse.json(
        { error: "That nickname is reserved. Please choose another name." },
        { status: 400 }
      );
    }
    finalGuestName = guestName;
  }

  // 5. Insert comment
  const { data: inserted, error: insertError } = await admin
    .from("comments")
    .insert({
      creation_id: creationId,
      parent_id: parentId ?? null,
      author_user_id: authorUserId,
      guest_name: finalGuestName,
      body,
      ip_hash: ipHash,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: insertError?.message ?? "Failed to post comment" },
      { status: 500 }
    );
  }

  const { data: publicRow } = await admin
    .from("public_comments")
    .select("*")
    .eq("id", inserted.id)
    .single();

  return NextResponse.json({ comment: publicRow }, { status: 201 });
}
