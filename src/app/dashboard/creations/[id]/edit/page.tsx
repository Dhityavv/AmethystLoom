import { notFound, redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CreationForm } from "@/components/CreationForm";
import type { Creation } from "@/types/database";

export default async function EditCreationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: creation } = await supabase
    .from("creations")
    .select("*")
    .eq("id", id)
    .eq("author_id", user.id)
    .single();

  if (!creation) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">Edit Creation</h1>
        <p className="mt-1 text-sm text-slate-400">
          Update details or resubmit your creation.
        </p>
      </div>
      <CreationForm initialCreation={creation as Creation} />
    </div>
  );
}
