"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, MessageSquareHeart, Layers } from "lucide-react";

export function HeroShowcase() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Dimensional depth planes moving at distinct parallax speeds
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const crystalFarY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const crystalNearY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-[#27203f] bg-[#100c1c] p-8 shadow-2xl shadow-black/50 sm:p-12 lg:p-16"
    >
      {/* Plane 1: Subtle voxel-inspired perspective grid */}
      <motion.div
        style={{ y: gridY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(to_right,#2e234f_1px,transparent_1px),linear-gradient(to_bottom,#2e234f_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_70%_30%,black_25%,transparent_75%)]"
      />

      {/* Plane 2: Far atmospheric amethyst facet */}
      <motion.div
        style={{ y: crystalFarY }}
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 h-80 w-80 rotate-12 rounded-3xl border border-purple-400/15 bg-gradient-to-br from-purple-700/20 via-fuchsia-900/10 to-transparent blur-[1px]"
      />

      {/* Plane 3: Near foreground shard */}
      <motion.div
        style={{ y: crystalNearY }}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-12 hidden h-44 w-44 -rotate-12 rounded-2xl border border-cyan-400/20 bg-gradient-to-tr from-[#1b1433]/90 via-purple-600/20 to-cyan-500/10 shadow-xl shadow-black/40 lg:block"
      />

      {/* Plane 4: Foreground Copy & Actions */}
      <motion.div
        style={{ y: contentY }}
        initial={{ opacity: 0.92, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-2xl"
      >
        <h1 className="text-balance text-3xl font-bold tracking-[-0.03em] text-slate-50 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
          Handcrafted Minecraft Mods, Shaders, Resource Packs &amp; Addons.
        </h1>

        <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-[#b9b2d3] sm:text-lg">
          Browse curated creations for Java and Bedrock with verified version
          compatibility, transparent external downloads, and instant no-login
          community comments.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/explore"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9d4edd] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-black/40 transition hover:bg-[#a855f7]"
            >
              Explore Creations
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2f264d] bg-[#141122] px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-purple-400/60 hover:bg-[#1c1730]"
            >
              Publish Your Work
            </Link>
          </motion.div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-[#a8a2c0]">
          <span className="inline-flex items-center gap-1.5">
            <MessageSquareHeart className="h-4 w-4 text-purple-400" />
            No account needed to comment
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-cyan-400" />
            Java &amp; Bedrock editions
          </span>
        </div>
      </motion.div>
    </section>
  );
}
