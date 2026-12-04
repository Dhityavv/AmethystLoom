"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Eye, ExternalLink, Sparkles } from "lucide-react";
import type { CreationWithAuthor } from "@/types/database";
import { CATEGORIES, EDITIONS } from "@/lib/constants";
import { formatCompactNumber } from "@/lib/utils";

interface CreationCardProps {
  creation: CreationWithAuthor;
}

export function CreationCard({ creation }: CreationCardProps) {
  const categoryLabel =
    CATEGORIES.find((c) => c.value === creation.category)?.label ??
    creation.category;
  const editionLabel =
    EDITIONS.find((e) => e.value === creation.edition)?.label ??
    creation.edition;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="h-full"
    >
      <Link
        href={`/creations/${creation.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#27203f] bg-[#141122] shadow-md shadow-black/30 transition-colors duration-200 hover:border-purple-500/60 hover:shadow-xl hover:shadow-black/50"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-[#1c1730]">
          {creation.thumbnail_url ? (
            <Image
              src={creation.thumbnail_url}
              alt={creation.title}
              fill
              className="object-cover transition duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1c1730] to-[#120d21]">
              <Sparkles className="h-10 w-10 text-purple-400/40" />
            </div>
          )}
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <span className="rounded-md bg-[#0b0914]/90 px-2.5 py-1 text-xs font-medium text-purple-200 backdrop-blur-sm">
              {categoryLabel}
            </span>
            {creation.is_featured && (
              <span className="rounded-md bg-[#9d4edd] px-2 py-1 text-xs font-semibold text-white">
                Featured
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-[#a8a2c0]">
            <span className="font-mono text-cyan-300">{editionLabel}</span>
            <span className="truncate">
              by {creation.author?.display_name ?? "Creator"}
            </span>
          </div>

          <h3 className="line-clamp-1 text-base font-semibold text-slate-50 transition group-hover:text-purple-300">
            {creation.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#a8a2c0]">
            {creation.summary}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-[#27203f] pt-3 text-xs text-[#a8a2c0]">
            <div className="flex flex-wrap gap-1.5">
              {creation.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-[#1c1730] px-2 py-0.5 text-slate-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-[#a8a2c0]" />
                {formatCompactNumber(creation.views_count)}
              </span>
              <span className="inline-flex items-center gap-1">
                <ExternalLink className="h-3.5 w-3.5 text-purple-400" />
                {formatCompactNumber(creation.clicks_count)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
