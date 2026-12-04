"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, RotateCcw } from "lucide-react";
import { CATEGORIES, EDITIONS, LOADERS, MC_VERSIONS } from "@/lib/constants";

export function FilterSidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  const currentCategory = searchParams.get("category") ?? "";
  const currentEdition = searchParams.get("edition") ?? "";
  const currentMcVersion = searchParams.get("mc_version") ?? "";
  const currentLoader = searchParams.get("loader") ?? "";
  const currentSort = searchParams.get("sort") ?? "newest";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    startTransition(() => {
      router.push(`/explore?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam("q", query.trim());
  }

  function handleReset() {
    setQuery("");
    startTransition(() => {
      router.push("/explore");
    });
  }

  return (
    <aside className="space-y-6 rounded-xl border border-[#27203f] bg-[#141122] p-5">
      <form onSubmit={handleSearchSubmit} className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Search
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mods, shaders..."
            className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-500 focus:outline-none"
          />
        </div>
      </form>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Sort By
        </label>
        <select
          value={currentSort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="views">Most Viewed</option>
          <option value="clicks">Most Downloaded</option>
          <option value="updated">Recently Updated</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Category
        </label>
        <select
          value={currentCategory}
          onChange={(e) => updateParam("category", e.target.value)}
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Edition
        </label>
        <select
          value={currentEdition}
          onChange={(e) => updateParam("edition", e.target.value)}
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
        >
          <option value="">All Editions</option>
          {EDITIONS.map((ed) => (
            <option key={ed.value} value={ed.value}>
              {ed.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Minecraft Version
        </label>
        <select
          value={currentMcVersion}
          onChange={(e) => updateParam("mc_version", e.target.value)}
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm font-mono text-slate-100 focus:border-purple-500 focus:outline-none"
        >
          <option value="">Any Version</option>
          {MC_VERSIONS.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Loader / Platform
        </label>
        <select
          value={currentLoader}
          onChange={(e) => updateParam("loader", e.target.value)}
          className="w-full rounded-lg border border-[#27203f] bg-[#0b0914] px-3 py-2 text-sm text-slate-100 focus:border-purple-500 focus:outline-none"
        >
          <option value="">Any Loader</option>
          {LOADERS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleReset}
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#27203f] bg-[#1c1730] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-purple-500/50 hover:text-white disabled:opacity-50"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Filters
      </button>
    </aside>
  );
}
