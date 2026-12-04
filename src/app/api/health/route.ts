import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { status: "degraded", supabase: "not_configured" },
      { status: 200 }
    );
  }

  const { error } = await supabase.from("creations").select("id").limit(1);
  if (error) {
    return NextResponse.json(
      { status: "error", supabase: "unreachable" },
      { status: 503 }
    );
  }

  return NextResponse.json({ status: "ok", supabase: "connected" });
}
