"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Send, Eye, Edit3 } from "lucide-react";
import { CATEGORIES, EDITIONS, LOADERS, MC_VERSIONS } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import { MarkdownRenderer } from "./MarkdownRenderer";
import type { Creation, CreationCategory, McEdition } from "@/types/database";

interface CreationFormProps {
  initialCreation?: Creation;
}

export function CreationForm({ initialCreation }: CreationFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialCreation);

  const [title, setTitle] = useState(initialCreation?.title ?? "");
  const [slug, setSlug] = useState(initialCreation?.slug ?? "");
  const [summary, setSummary] = useState(initialCreation?.summary ?? "");
  const [descriptionMd, setDescriptionMd] = useState(
    initialCreation?.description_md ?? ""
  );
  const [category, setCategory] = useState<CreationCategory>(
    initialCreation?.category ?? "mod"
  );
  const [edition, setEdition] = useState<McEdition>(
    initialCreation?.edition ?? "java"
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialCreation?.thumbnail_url ?? ""
  );
  const [tagsInput, setTagsInput] = useState(
    initialCreation?.tags.join(", ") ?? ""
  );

  // Initial version fields for new creations
  const [versionNumber, setVersionNumber] = useState("1.0.0");
  const [mcVersion, setMcVersion] = useState<string>(MC_VERSIONS[0]);
  const [loader, setLoader] = useState<string>(LOADERS[0]);
  const [downloadLabel, setDownloadLabel] = useState("Modrinth");
  const [downloadUrl, setDownloadUrl] = useState("");

  const [previewMode, setPreviewMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!isEdit) {
      setSlug(slugify(val));
    }
  }

  async function handleSubmit(intent: "draft" | "submit") {
    setError(null);
    setSubmitting(true);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    const payload: Record<string, unknown> = {
      title,
      slug,
      summary,
      description_md: descriptionMd,
      category,
      edition,
      thumbnail_url: thumbnailUrl.trim() || null,
      tags,
      intent,
    };

    if (!isEdit && downloadUrl.trim()) {
      payload.initialVersion = {
        version_number: versionNumber.trim() || "1.0.0",
        mc_versions: [mcVersion],
        loaders: [loader],
        external_links: [
          {
            label: downloadLabel.trim() || "Download",
            platform: downloadLabel.trim().toLowerCase() || "external",
            url: downloadUrl.trim(),
          },
        ],
      };
    }

    try {
      const endpoint = isEdit
        ? `/api/creations/${initialCreation!.id}`
        : "/api/creations";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save creation.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while saving creation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 rounded-2xl border border-[#27203f] bg-[#141122] p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Amethyst Horizons Shader"
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Slug *
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="amethyst-horizons-shader"
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 font-mono text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-300">
          Short Summary * (max 240 chars)
        </label>
        <input
          type="text"
          required
          maxLength={240}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="A lightweight atmospheric shader with amethyst reflections."
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CreationCategory)}
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Edition *
          </label>
          <select
            value={edition}
            onChange={(e) => setEdition(e.target.value as McEdition)}
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100"
          >
            {EDITIONS.map((ed) => (
              <option key={ed.value} value={ed.value}>
                {ed.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="vanilla-plus, lighting, 1.21"
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-300">
          Thumbnail Image URL (HTTPS)
        </label>
        <input
          type="url"
          value={thumbnailUrl}
          onChange={(e) => setThumbnailUrl(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100"
        />
      </div>

      {/* Markdown Description */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-medium text-slate-300">
            Description (Markdown) *
          </label>
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-400 hover:text-purple-300"
          >
            {previewMode ? (
              <>
                <Edit3 className="h-3.5 w-3.5" />
                Edit Markdown
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Preview
              </>
            )}
          </button>
        </div>

        {previewMode ? (
          <div className="min-h-[200px] rounded-lg border border-[#27203f] bg-[#0b0914] p-4">
            <MarkdownRenderer content={descriptionMd || "*Nothing to preview*"} />
          </div>
        ) : (
          <textarea
            required
            rows={8}
            value={descriptionMd}
            onChange={(e) => setDescriptionMd(e.target.value)}
            placeholder="## Features&#10;- Dynamic lighting&#10;- Zero lag"
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] p-3 font-mono text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
          />
        )}
      </div>

      {/* Initial External Release (new creation) */}
      {!isEdit && (
        <div className="space-y-4 rounded-xl border border-[#27203f] bg-[#0b0914] p-4">
          <h3 className="text-sm font-semibold text-slate-200">
            Initial Release & External Download Link
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Version
              </label>
              <input
                type="text"
                value={versionNumber}
                onChange={(e) => setVersionNumber(e.target.value)}
                className="w-full rounded-lg border border-[#27203f] bg-[#141122] px-3 py-2 font-mono text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                MC Version
              </label>
              <select
                value={mcVersion}
                onChange={(e) => setMcVersion(e.target.value)}
                className="w-full rounded-lg border border-[#27203f] bg-[#141122] px-3 py-2 font-mono text-sm text-slate-100"
              >
                {MC_VERSIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Loader
              </label>
              <select
                value={loader}
                onChange={(e) => setLoader(e.target.value)}
                className="w-full rounded-lg border border-[#27203f] bg-[#141122] px-3 py-2 text-sm text-slate-100"
              >
                {LOADERS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Platform Label
              </label>
              <input
                type="text"
                value={downloadLabel}
                onChange={(e) => setDownloadLabel(e.target.value)}
                placeholder="Modrinth"
                className="w-full rounded-lg border border-[#27203f] bg-[#141122] px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                External Download URL (HTTPS)
              </label>
              <input
                type="url"
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                placeholder="https://modrinth.com/mod/..."
                className="w-full rounded-lg border border-[#27203f] bg-[#141122] px-3 py-2 text-sm text-slate-100"
              />
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#27203f] pt-5">
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleSubmit("draft")}
          className="inline-flex items-center gap-2 rounded-lg border border-[#27203f] bg-[#0b0914] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-purple-500/50 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          Save as Draft
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleSubmit("submit")}
          className="inline-flex items-center gap-2 rounded-lg bg-[#9d4edd] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a855f7] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Submitting..." : "Submit / Publish"}
        </button>
      </div>
    </div>
  );
}
