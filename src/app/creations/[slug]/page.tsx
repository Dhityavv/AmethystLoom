import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { Eye, ExternalLink, ShieldCheck, Tag } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { CATEGORIES, EDITIONS } from "@/lib/constants";
import { formatCompactNumber } from "@/lib/utils";
import { GalleryCarousel } from "@/components/GalleryCarousel";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { VersionList } from "@/components/VersionList";
import { CommentsSection } from "@/components/CommentsSection";
import { ViewTracker } from "@/components/ViewTracker";
import { ReportModal } from "@/components/ReportModal";
import type {
  CreationImage,
  CreationVersion,
  CreationWithAuthor,
  PublicComment,
} from "@/types/database";

interface CreationDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CreationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { title: "Creation" };

  const { data } = await supabase
    .from("creations")
    .select("title, summary, thumbnail_url")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!data) return { title: "Not Found" };

  return {
    title: data.title,
    description: data.summary,
    openGraph: {
      title: data.title,
      description: data.summary,
      images: data.thumbnail_url ? [data.thumbnail_url] : [],
    },
  };
}

export default async function CreationDetailPage({
  params,
}: CreationDetailPageProps) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const { data: creationData } = await supabase
    .from("creations")
    .select(
      "*, author:profiles!creations_author_id_fkey(id, username, display_name, avatar_url, role)"
    )
    .eq("slug", slug)
    .single();

  if (!creationData) notFound();
  const creation = creationData as unknown as CreationWithAuthor;

  const [{ data: imagesData }, { data: versionsData }, { data: commentsData }, { data: authData }] =
    await Promise.all([
      supabase
        .from("creation_images")
        .select("*")
        .eq("creation_id", creation.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("creation_versions")
        .select("*")
        .eq("creation_id", creation.id)
        .order("released_at", { ascending: false }),
      supabase
        .from("public_comments")
        .select("*")
        .eq("creation_id", creation.id)
        .order("created_at", { ascending: true }),
      supabase.auth.getUser(),
    ]);

  let currentUserRole: string | null = null;
  if (authData.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();
    currentUserRole = profile?.role ?? null;
  }

  const images = (imagesData as CreationImage[]) ?? [];
  const versions = (versionsData as CreationVersion[]) ?? [];
  const comments = (commentsData as PublicComment[]) ?? [];

  const categoryLabel =
    CATEGORIES.find((c) => c.value === creation.category)?.label ??
    creation.category;
  const editionLabel =
    EDITIONS.find((e) => e.value === creation.edition)?.label ??
    creation.edition;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ViewTracker creationId={creation.id} />

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        {/* Main Column */}
        <div className="space-y-10">
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {creation.thumbnail_url && (
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#27203f] bg-[#141122]">
                <Image
                  src={creation.thumbnail_url}
                  alt={creation.title}
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              </div>
            )}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-purple-500/15 px-2.5 py-1 font-medium text-purple-300">
                  {categoryLabel}
                </span>
                <span className="rounded-md bg-[#1c1730] px-2.5 py-1 font-mono text-cyan-300">
                  {editionLabel}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-50 sm:text-4xl">
                {creation.title}
              </h1>
              <p className="text-base text-slate-300">{creation.summary}</p>
            </div>
          </div>

          {/* Gallery */}
          {images.length > 0 && (
            <GalleryCarousel images={images} title={creation.title} />
          )}

          {/* Description */}
          <section className="rounded-xl border border-[#27203f] bg-[#141122] p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-100">
              Overview
            </h2>
            <MarkdownRenderer content={creation.description_md} />
          </section>

          {/* Versions & External Downloads */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-50">
              Releases & Downloads
            </h2>
            <VersionList creationId={creation.id} versions={versions} />
          </section>

          {/* No-Login Comments */}
          <CommentsSection
            creationId={creation.id}
            creationAuthorId={creation.author_id}
            initialComments={comments}
            currentUserId={authData.user?.id ?? null}
            currentUserRole={currentUserRole}
          />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-[#27203f] bg-[#141122] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Creator
            </h3>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-600/30 text-sm font-bold text-purple-200">
                {creation.author?.display_name?.[0]?.toUpperCase() ?? "C"}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                  {creation.author?.display_name ?? "Creator"}
                  {(creation.author?.role === "verified_creator" ||
                    creation.author?.role === "admin") && (
                    <ShieldCheck className="h-4 w-4 text-purple-400" />
                  )}
                </div>
                <div className="text-xs text-slate-400">
                  @{creation.author?.username}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#27203f] pt-4 text-center">
              <div className="rounded-lg bg-[#0b0914] p-3">
                <div className="flex items-center justify-center gap-1 font-mono text-base font-bold text-slate-100">
                  <Eye className="h-4 w-4 text-slate-400" />
                  {formatCompactNumber(creation.views_count)}
                </div>
                <div className="text-[11px] text-slate-400">Views</div>
              </div>
              <div className="rounded-lg bg-[#0b0914] p-3">
                <div className="flex items-center justify-center gap-1 font-mono text-base font-bold text-purple-300">
                  <ExternalLink className="h-4 w-4 text-purple-400" />
                  {formatCompactNumber(creation.clicks_count)}
                </div>
                <div className="text-[11px] text-slate-400">Downloads</div>
              </div>
            </div>

            {creation.tags.length > 0 && (
              <div className="border-t border-[#27203f] pt-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Tag className="h-3.5 w-3.5" />
                  Tags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {creation.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-[#1c1730] px-2.5 py-1 text-xs text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <ReportModal targetType="creation" targetId={creation.id} />
        </aside>
      </div>
    </div>
  );
}
