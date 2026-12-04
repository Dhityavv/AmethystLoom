"use client";

import { ExternalLink, Calendar, Layers } from "lucide-react";
import type { CreationVersion } from "@/types/database";
import { getDomainLabel } from "@/lib/utils";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface VersionListProps {
  creationId: string;
  versions: CreationVersion[];
}

export function VersionList({ creationId, versions }: VersionListProps) {
  async function handleDownloadClick(url: string) {
    try {
      await fetch(`/api/creations/${creationId}/click`, {
        method: "POST",
        keepalive: true,
      });
    } catch {
      // Non-blocking analytics
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  if (versions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#27203f] bg-[#141122] p-6 text-sm text-slate-400">
        No releases published yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {versions.map((ver) => (
        <div
          key={ver.id}
          className="rounded-xl border border-[#27203f] bg-[#141122] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-purple-500/15 px-3 py-1 font-mono text-sm font-semibold text-purple-300">
                v{ver.version_number}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(ver.released_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {ver.external_links.map((link, idx) => (
                <button
                  key={`${link.url}-${idx}`}
                  type="button"
                  onClick={() => handleDownloadClick(link.url)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#9d4edd] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#a855f7]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{link.label}</span>
                  <span className="font-mono text-[10px] text-purple-100/80">
                    ({getDomainLabel(link.url)})
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Layers className="h-3.5 w-3.5" />
              Compatibility:
            </span>
            {ver.mc_versions.map((mc) => (
              <span
                key={mc}
                className="rounded bg-[#1c1730] px-2 py-0.5 font-mono text-cyan-300"
              >
                {mc}
              </span>
            ))}
            {ver.loaders.map((loader) => (
              <span
                key={loader}
                className="rounded bg-[#1c1730] px-2 py-0.5 text-purple-200"
              >
                {loader}
              </span>
            ))}
          </div>

          {ver.changelog_md && (
            <div className="mt-4 border-t border-[#27203f] pt-3 text-sm">
              <MarkdownRenderer content={ver.changelog_md} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
