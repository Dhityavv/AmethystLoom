import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { reportPayloadSchema } from "@/lib/validators";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { extractClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = reportPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report" },
      { status: 400 }
    );
  }

  const ip = extractClientIp(req.headers);
  const ok = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!ok) {
    return NextResponse.json(
      { error: "Verification failed" },
      { status: 403 }
    );
  }

  const { error } = await admin.from("reports").insert({
    target_type: parsed.data.targetType,
    target_id: parsed.data.targetId,
    reason: parsed.data.reason,
    details: parsed.data.details || null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
