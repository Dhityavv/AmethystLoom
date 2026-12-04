import { redirect } from "next/navigation";
import { ShieldCheck, Clock, Flag } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminReviewActions } from "@/components/AdminReviewActions";
import type { CreationWithAuthor, Report } from "@/types/database";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const [{ data: pendingData }, { data: reportsData }] = await Promise.all([
    supabase
      .from("creations")
      .select(
        "*, author:profiles!creations_author_id_fkey(id, username, display_name, avatar_url, role)"
      )
      .eq("status", "pending_review")
      .order("created_at", { ascending: true }),
    supabase
      .from("reports")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const pending = (pendingData as unknown as CreationWithAuthor[]) ?? [];
  const reports = (reportsData as Report[]) ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 border-b border-[#27203f] pb-6">
        <ShieldCheck className="h-6 w-6 text-purple-400" />
        <div>
          <h1 className="text-2xl font-bold text-slate-50">
            Admin Moderation Panel
          </h1>
          <p className="text-sm text-slate-400">
            Review submitted creations and inspect community reports.
          </p>
        </div>
      </div>

      {/* Review Queue */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-semibold text-slate-100">
            Pending Review ({pending.length})
          </h2>
        </div>

        {pending.length > 0 ? (
          <div className="space-y-4">
            {pending.map((item) => (
              <div
                key={item.id}
                className="space-y-3 rounded-xl border border-[#27203f] bg-[#141122] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      by {item.author?.display_name} (@{item.author?.username})
                      • {item.category} • {item.edition}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-300">{item.summary}</p>
                <AdminReviewActions
                  creationId={item.id}
                  isFeatured={item.is_featured}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[#27203f] p-8 text-center text-sm text-slate-400">
            Review queue is empty.
          </p>
        )}
      </section>

      {/* Open Reports */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Flag className="h-5 w-5 text-rose-400" />
          <h2 className="text-lg font-semibold text-slate-100">
            Open Reports ({reports.length})
          </h2>
        </div>

        {reports.length > 0 ? (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl border border-[#27203f] bg-[#141122] p-4 text-sm"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono uppercase text-rose-300">
                    {rep.target_type} • {rep.target_id}
                  </span>
                  <span>
                    {new Date(rep.created_at).toLocaleDateString("en-US")}
                  </span>
                </div>
                <p className="mt-1 font-semibold text-slate-100">
                  {rep.reason}
                </p>
                {rep.details && (
                  <p className="mt-1 text-slate-400">{rep.details}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[#27203f] p-8 text-center text-sm text-slate-400">
            No open reports.
          </p>
        )}
      </section>
    </div>
  );
}
