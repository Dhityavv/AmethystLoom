import { Suspense } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { FilterSidebar } from "@/components/FilterSidebar";
import { CreationCard } from "@/components/CreationCard";
import type { CreationWithAuthor } from "@/types/database";

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    edition?: string;
    mc_version?: string;
    loader?: string;
    sort?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const supabase = await createServerSupabaseClient();
  let creations: CreationWithAuthor[] = [];

  if (supabase) {
    let query = supabase
      .from("creations")
      .select(
        "*, author:profiles!creations_author_id_fkey(id, username, display_name, avatar_url, role), versions:creation_versions(mc_versions, loaders)"
      )
      .eq("status", "published");

    if (params.category) {
      query = query.eq("category", params.category);
    }
    if (params.edition) {
      query = query.eq("edition", params.edition);
    }
    if (params.q) {
      query = query.textSearch("search_vector", params.q, {
        type: "websearch",
      });
    }

    switch (params.sort) {
      case "views":
        query = query.order("views_count", { ascending: false });
        break;
      case "clicks":
        query = query.order("clicks_count", { ascending: false });
        break;
      case "updated":
        query = query.order("updated_at", { ascending: false });
        break;
      default:
        query = query.order("published_at", { ascending: false });
    }

    const { data } = await query.limit(48);
    let rows = (data as unknown as CreationWithAuthor[]) ?? [];

    if (params.mc_version) {
      rows = rows.filter((r) =>
        r.versions?.some((v) => v.mc_versions.includes(params.mc_version!))
      );
    }
    if (params.loader) {
      rows = rows.filter((r) =>
        r.versions?.some((v) => v.loaders.includes(params.loader!))
      );
    }

    creations = rows;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-50 sm:text-3xl">
          Explore Creations
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Filter by category, Minecraft edition, version, or loader.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-[#141122]" />
          }
        >
          <FilterSidebar />
        </Suspense>

        <div>
          {creations.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {creations.map((item) => (
                <CreationCard key={item.id} creation={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#27203f] bg-[#141122]/60 p-12 text-center">
              <p className="text-sm text-slate-400">
                No creations match your current filters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
