import Link from "next/link";
import { Sparkles, Compass, LayoutDashboard, ShieldCheck, LogIn } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { MobileNav } from "./MobileNav";

export async function Navbar() {
  const supabase = await createServerSupabaseClient();
  let user = null;
  let role: string | null = null;

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    user = data.user;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      role = profile?.role ?? null;
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#27203f] bg-[#0b0914]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <MobileNav />

          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-50 transition hover:text-purple-300"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-md shadow-black/40">
              <Sparkles className="h-4 w-4 text-white" />
            </span>
            <span>AmethystLoom</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 sm:flex">
            <Link
              href="/explore"
              className="flex items-center gap-1.5 transition hover:text-purple-300"
            >
              <Compass className="h-4 w-4" />
              Explore
            </Link>
            <Link
              href="/explore?category=mod"
              className="transition hover:text-purple-300"
            >
              Mods
            </Link>
            <Link
              href="/explore?category=resourcepack"
              className="transition hover:text-purple-300"
            >
              Resource Packs
            </Link>
            <Link
              href="/explore?category=shader"
              className="transition hover:text-purple-300"
            >
              Shaders
            </Link>
            <Link
              href="/explore?category=addon"
              className="transition hover:text-purple-300"
            >
              Addons
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-300 transition hover:bg-purple-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#9d4edd] px-3.5 py-2 text-sm font-medium text-white shadow-sm shadow-black/30 transition hover:bg-[#a855f7]"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Creator Studio</span>
              <span className="sm:hidden">Studio</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#27203f] bg-[#141122] px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-purple-500/50 hover:text-white"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Creator Sign In</span>
              <span className="sm:hidden">Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
