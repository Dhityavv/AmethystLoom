import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  await supabase.rpc("increment_creation_clicks", { p_creation_id: id });
  return NextResponse.json({ ok: true });
}
