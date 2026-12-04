import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#27203f] bg-[#0b0914] py-10 text-sm text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-slate-300">
          <Sparkles className="h-4 w-4 text-purple-400" />
          <span className="font-semibold text-slate-100">AmethystLoom</span>
          <span className="text-slate-500">—</span>
          <span>Minecraft Creations Showcase & Community</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/explore" className="transition hover:text-purple-300">
            Explore
          </Link>
          <Link href="/login" className="transition hover:text-purple-300">
            Publish Creation
          </Link>
        </div>
      </div>
    </footer>
  );
}
