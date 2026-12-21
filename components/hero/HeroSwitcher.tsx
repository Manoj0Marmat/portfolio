"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroVariants } from "@/lib/db/schema";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import styles from "./Hero.module.css";

import { effectKeys, isEffect, type PhotoEffect } from "@/lib/photoEffects";
import { HeroTextRing } from "@/components/flourish/HeroTextRing";

export function HeroSwitcher({
  photoUrl, name, mode, enabled, pinned,
}: {
  photoUrl: string;
  name: string;
  mode: string;
  enabled: HeroVariants;
  pinned: string | null;
}) {
  const [selection, select] = useState<PhotoEffect>();
  const [ratio, setRatio] = useState(0.8);
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const current = mode === "pinned"
    ? (isEffect(pinned) ? pinned : "original")
    : selection ?? "original";

  useEffect(() => {
    if (mode !== "random") return;
    const choices = effectKeys.filter((key) => enabled[key]);
    const id = requestAnimationFrame(() => {
      const pick = choices[Math.floor(Math.random() * choices.length)];
      select((previous) => previous ?? pick);
    });
    return () => cancelAnimationFrame(id);
  }, [mode, enabled]);

  useEffect(() => {
    const el = stage.current;
    if (!el || reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  if (failed) return <div className="text-center text-8xl font-bold text-accent">MM</div>;

  // Fit wide photos across the stage and keep the top of tall portraits intact.
  const width = Math.min(94, Math.max(70, 94 * ratio));
  const height = Math.min(94, width / ratio);
  const original = current === "original";
  return (
    <div className={styles.hero} data-effect={current}>
      <div ref={stage} className={styles.stage}
        onPointerMove={(event) => {
          if (reduced || original) return;
          const el = event.currentTarget;
          const rect = el.getBoundingClientRect();
          el.style.setProperty("--x", ((event.clientX - rect.left) / rect.width * 100) + "%");
          el.style.setProperty("--y", ((event.clientY - rect.top) / rect.height * 100) + "%");
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--x");
          event.currentTarget.style.removeProperty("--y");
        }}
      >
        {!original && <HeroTextRing />}
        <div className={styles.orbit} aria-hidden />
        <div className={styles.photo} style={{
          width: original ? "100%" : width + "%",
          height: original ? "100%" : height + "%",
        }}>
          {/* Native image supports arbitrary owner-provided URLs without canvas CORS. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoUrl} alt={name} fetchPriority="high"
            onLoad={({ currentTarget: img }) => setRatio(img.naturalWidth / img.naturalHeight)}
            onError={() => setFailed(true)} />
          {!original && <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="" className={styles.lens} />
            <div className={styles.light} aria-hidden />
          </>}
        </div>
        {!original && <>
          <div className={styles.arc} aria-hidden />
          <div className={styles.dust} aria-hidden>
            {Array.from({ length: current === "particle" ? 66 : 9 }, (_, i) => (
              <i key={i} style={{
                left: (50 + Math.cos(i * 2.4) * (34 + i % 16)) + "%",
                top: (50 + Math.sin(i * 2.4) * (32 + i % 17)) + "%",
                animationDelay: -i * 0.37 + "s",
              }} />
            ))}
          </div>
        </>}
      </div>
    </div>
  );
}
