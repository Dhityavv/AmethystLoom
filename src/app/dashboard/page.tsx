import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Edit, ExternalLink, ShieldCheck } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Creation } from "@/types/database";

const STATUS_BADGE: Record<string, string> = {
  draft: "bg-slate-700/50 text-slate-300",
  pending_review: "bg-amber-500/20 text-amber-300",
  published: "bg-emerald-500/20 text-emerald-300",
  rejected: "bg-rose-500/20 text-rose-300",
};

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: creationsData }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("creations")
      .select("*")
      .eq("author_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  const creations = (creationsData as Creation[]) ?? [];

  async function signOut() {
    "use server";
    const client = await createServerSupabaseClient();
    if (client) await client.auth.signOut();
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27203f] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-50">Creator Studio</h1>
            {(profile?.role === "verified_creator" ||
              profile?.role === "admin") && (
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/20 px-2.5 py-0.5 text-xs font-medium text-purple-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {profile.role === "admin" ? "Admin" : "Verified Creator"}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Manage your mods, shaders, resource packs, and addons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/creations/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#9d4edd] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#a855f7]"
          >
            <Plus className="h-4 w-4" />
            New Creation
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg border border-[#27203f] bg-[#141122] px-3.5 py-2 text-sm text-slate-300 transition hover:text-white"
            >
              Sign Out
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {creations.length > 0 ? (
          creations.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#27203f] bg-[#141122] p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-slate-100">
                    {c.title}
                  </h2>
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[c.status] ?? ""}`}
                  >
                    {c.status.replace("_", " ")}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{c.summary}</p>
                {c.status === "rejected" && c.rejection_reason && (
                  <p className="text-xs text-rose-300">
                    Rejection note: {c.rejection_reason}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {c.status === "published" && (
                  <Link
                    href={`/creations/${c.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-purple-500/50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </Link>
                )}
                <Link
                  href={`/dashboard/creations/${c.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#27203f] bg-[#1c1730] px-3 py-1.5 text-xs font-medium text-purple-200 hover:border-purple-500/50"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-[#27203f] bg-[#141122]/60 p-12 text-center">
            <p className="text-sm text-slate-400">
              You haven&apos;t created any projects yet. Click &ldquo;New
              Creation&rdquo; to publish your first work.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
