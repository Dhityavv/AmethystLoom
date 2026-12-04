import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CreationForm } from "@/components/CreationForm";

export default async function NewCreationPage() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">New Creation</h1>
        <p className="mt-1 text-sm text-slate-400">
          Submit your mod, resource pack, shader, or addon to AmethystLoom.
        </p>
      </div>
      <CreationForm />
    </div>
  );
}
