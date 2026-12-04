import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { creationPayloadSchema, versionPayloadSchema } from "@/lib/validators";
import { resolveCreationStatus } from "@/lib/creation-status";

const createWithVersionSchema = creationPayloadSchema.extend({
  initialVersion: versionPayloadSchema.optional(),
});

export async function POST(req: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createWithVersionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", user.id)
    .single();

  if (profile?.is_suspended) {
    return NextResponse.json({ error: "Account suspended" }, { status: 403 });
  }

  const { intent, initialVersion, ...fields } = parsed.data;
  const status = resolveCreationStatus(intent, profile?.role);

  const { data: created, error } = await supabase
    .from("creations")
    .insert({
      ...fields,
      author_id: user.id,
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
    })
    .select("id, slug, status")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create" },
      { status: 400 }
    );
  }

  if (initialVersion) {
    await supabase.from("creation_versions").insert({
      creation_id: created.id,
      ...initialVersion,
    });
  }

  return NextResponse.json({ creation: created }, { status: 201 });
}
