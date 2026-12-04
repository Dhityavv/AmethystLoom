import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CreationCard } from "@/components/CreationCard";
import { HeroShowcase } from "@/components/HeroShowcase";
import { StaggerGrid } from "@/components/StaggerGrid";
import { CATEGORIES } from "@/lib/constants";
import type { CreationWithAuthor } from "@/types/database";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  let featured: CreationWithAuthor[] = [];
  let latest: CreationWithAuthor[] = [];

  if (supabase) {
    const [{ data: featuredData }, { data: latestData }] = await Promise.all([
      supabase
        .from("creations")
        .select(
          "*, author:profiles!creations_author_id_fkey(id, username, display_name, avatar_url, role)"
        )
        .eq("status", "published")
        .eq("is_featured", true)
        .order("published_at", { ascending: false })
        .limit(3),
      supabase
        .from("creations")
        .select(
          "*, author:profiles!creations_author_id_fkey(id, username, display_name, avatar_url, role)"
        )
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(6),
    ]);

    featured = (featuredData as unknown as CreationWithAuthor[]) ?? [];
    latest = (latestData as unknown as CreationWithAuthor[]) ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <HeroShowcase />

      {/* Quick Category Strip */}
      <section
        aria-label="Browse by category"
        className="mt-10 flex flex-wrap items-center gap-2.5"
      >
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.value}
            href={`/explore?category=${cat.value}`}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-[#27203f] bg-[#141122] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-purple-500/60 hover:bg-[#1c1730] hover:text-purple-200"
          >
            {cat.label}
          </Link>
        ))}
      </section>

      {/* Featured Creations */}
      {featured.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
              Featured Creations
            </h2>
            <Link
              href="/explore"
              className="text-sm font-medium text-purple-300 transition hover:text-purple-200"
            >
              View all →
            </Link>
          </div>
          <StaggerGrid>
            {featured.map((item) => (
              <CreationCard key={item.id} creation={item} />
            ))}
          </StaggerGrid>
        </section>
      )}

      {/* Latest Creations */}
      <section className="mt-16">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
            Latest Releases
          </h2>
          <Link
            href="/explore?sort=newest"
            className="text-sm font-medium text-purple-300 transition hover:text-purple-200"
          >
            Browse catalog →
          </Link>
        </div>

        {latest.length > 0 ? (
          <StaggerGrid>
            {latest.map((item) => (
              <CreationCard key={item.id} creation={item} />
            ))}
          </StaggerGrid>
        ) : (
          <div className="rounded-xl border border-dashed border-[#27203f] bg-[#141122]/60 p-10 text-center">
            <p className="text-sm text-[#a8a2c0]">
              No published creations yet. Connect Supabase and publish your first
              mod, shader, resource pack, or addon from Creator Studio.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
