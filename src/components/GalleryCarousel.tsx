"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CreationImage } from "@/types/database";

interface GalleryCarouselProps {
  images: CreationImage[];
  title: string;
}

export function GalleryCarousel({ images, title }: GalleryCarouselProps) {
  const [index, setIndex] = useState(0);

  if (images.length === 0) return null;

  const current = images[index];

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#27203f] bg-[#0b0914]">
        <Image
          src={current.image_url}
          alt={current.caption || title}
          fill
          className="object-contain"
          sizes="(max-width: 1024px) 100vw, 800px"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i - 1 + images.length) % images.length)
              }
              aria-label="Previous screenshot"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0b0914]/80 p-2 text-slate-200 transition hover:bg-purple-600"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % images.length)}
              aria-label="Next screenshot"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0b0914]/80 p-2 text-slate-200 transition hover:bg-purple-600"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {current.caption && (
        <p className="text-center text-xs text-slate-400">{current.caption}</p>
      )}

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition ${
                i === index
                  ? "border-purple-500 ring-2 ring-purple-500/30"
                  : "border-[#27203f] opacity-60 hover:opacity-100"
              }`}
            >
              <Image
                src={img.image_url}
                alt={img.caption || `${title} ${i + 1}`}
                fill
                className="object-cover"
                sizes="96px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
