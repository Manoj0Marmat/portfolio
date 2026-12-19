"use client";

import { useEffect, useState } from "react";
import type { HeroVariants } from "@/lib/db/schema";
import { AsciiHero } from "./AsciiHero";
import { LiquidHero } from "./LiquidHero";
import { ParticleHero } from "./ParticleHero";
import { TerminalHero } from "./TerminalHero";

type Variant = "ascii" | "terminal" | "webgl" | "particle";

function StaticPhoto({ photoUrl, name }: { photoUrl: string; name: string }) {
  return (
    <div className="aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-white/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
    </div>
  );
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

  if (!variant) return <StaticPhoto photoUrl={photoUrl} name={name} />;

  switch (variant) {
    case "ascii":
      return <AsciiHero photoUrl={photoUrl} name={name} />;
    case "terminal":
      return <TerminalHero photoUrl={photoUrl} name={name} />;
    case "webgl":
      return <LiquidHero photoUrl={photoUrl} name={name} />;
    case "particle":
      return <ParticleHero photoUrl={photoUrl} name={name} />;
  }
}
