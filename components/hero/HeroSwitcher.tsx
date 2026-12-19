"use client";

import { useEffect, useState } from "react";
import type { HeroVariants } from "@/lib/db/schema";
import { AsciiHero } from "./AsciiHero";
import { LiquidHero } from "./LiquidHero";
import { ParticleHero } from "./ParticleHero";
import { TerminalHero } from "./TerminalHero";

type Variant = "ascii" | "terminal" | "webgl" | "particle";

function StaticPhoto({ photoUrl, name }: { photoUrl: string; name: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photoUrl} alt={name} className="h-full w-full object-cover" />;
}

/**
 * Picks a hero treatment per visit (random among enabled, or the pinned one).
 * SSR + reduced-motion render a plain photo, and the variant is chosen on mount
 * to avoid hydration mismatch — so every reload can look different.
 */
export function HeroSwitcher({
  photoUrl,
  mode,
  enabled,
  pinned,
  name,
}: {
  photoUrl: string;
  mode: string;
  enabled: HeroVariants;
  pinned: string | null;
  name: string;
}) {
  const [variant, setVariant] = useState<Variant | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const keys = (["ascii", "terminal", "webgl", "particle"] as Variant[]).filter(
      (k) => enabled[k],
    );
    if (keys.length === 0) return;
    if (mode === "pinned" && pinned && enabled[pinned as Variant]) {
      setVariant(pinned as Variant);
    } else {
      setVariant(keys[Math.floor(Math.random() * keys.length)]);
    }
  }, [mode, pinned, enabled]);

  const inner = () => {
    switch (variant) {
      case "ascii":
        return <AsciiHero photoUrl={photoUrl} name={name} />;
      case "terminal":
        return <TerminalHero photoUrl={photoUrl} name={name} />;
      case "webgl":
        return <LiquidHero photoUrl={photoUrl} name={name} />;
      case "particle":
        return <ParticleHero photoUrl={photoUrl} name={name} />;
      default:
        return <StaticPhoto photoUrl={photoUrl} name={name} />;
    }
  };

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] shadow-2xl shadow-black/60 ring-1 ring-white/10">
      {inner()}
      {/* soft vignette so the image melts into the page instead of a hard box */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[1.75rem] shadow-[inset_0_0_80px_20px_rgba(10,10,10,0.55)]"
      />
    </div>
  );
}
