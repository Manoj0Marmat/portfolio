"use client";

import type { CSSProperties } from "react";
import { useRef } from "react";

/** Duotone photo with an accent light that follows the cursor + subtle scale. */
export function LiquidHero({ photoUrl, name }: { photoUrl: string; name: string }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className="group relative aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-white/10"
      style={{ "--mx": "50%", "--my": "50%" } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl}
        alt={name}
        className="h-full w-full object-cover grayscale contrast-125 transition-transform duration-500 group-hover:scale-105"
      />
      <div
        className="pointer-events-none absolute inset-0 mix-blend-color"
        style={{
          background:
            "radial-gradient(circle at var(--mx) var(--my), rgba(99,102,241,0.95), rgba(236,72,153,0.5) 40%, transparent 72%)",
        }}
      />
    </div>
  );
}
