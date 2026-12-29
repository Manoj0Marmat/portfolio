"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroVariants } from "@/lib/db/schema";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import styles from "./Hero.module.css";

import { effectKeys, isEffect, type PhotoEffect } from "@/lib/photoEffects";

export function HeroSwitcher({
  photoUrl,
  name,
  mode,
  enabled,
  pinned,
}: {
  photoUrl: string;
  name: string;
  mode: string;
  enabled: HeroVariants;
  pinned: string | null;
}) {
  const [selection, select] = useState<PhotoEffect>();
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const current =
    mode === "pinned"
      ? isEffect(pinned)
        ? pinned
        : "original"
      : (selection ?? "original");

  useEffect(() => {
    if (mode !== "random") return;
    const choices = effectKeys.filter((key) => enabled[key]);
    const id = requestAnimationFrame(() => {
      let pick = choices[Math.floor(Math.random() * choices.length)];
      try {
        const saved = sessionStorage.getItem("portfolio:portrait");
        if (isEffect(saved) && choices.includes(saved)) pick = saved;
        if (pick) sessionStorage.setItem("portfolio:portrait", pick);
      } catch {}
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

  if (failed)
    return <div className="text-center text-8xl font-bold text-accent">MM</div>;

  const original = current === "original" || current === "ascii";
  return (
    <div
      className={styles.hero}
      data-effect={original ? "original" : current}
      data-variant={current}
    >
      <div
        ref={stage}
        className={styles.stage}
        onPointerMove={(event) => {
          if (reduced || current === "original") return;
          const el = event.currentTarget;
          const rect = el.getBoundingClientRect();
          el.style.setProperty(
            "--x",
            ((event.clientX - rect.left) / rect.width) * 100 + "%",
          );
          el.style.setProperty(
            "--y",
            ((event.clientY - rect.top) / rect.height) * 100 + "%",
          );
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--x");
          event.currentTarget.style.removeProperty("--y");
        }}
      >
        {current !== "original" && (
          <div aria-hidden className={styles.dayArt}>
            <i />
            <i />
            <i />
          </div>
        )}
        {!original && <div className={styles.grid} aria-hidden />}
        <div className={styles.photo}>
          {/* Native image supports arbitrary owner-provided URLs without canvas CORS. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt={name}
            fetchPriority="high"
            onError={() => setFailed(true)}
          />
          {!original && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl} alt="" className={styles.lens} />
              <div className={styles.light} aria-hidden />
            </>
          )}
        </div>
        {!original && (
          <span className={styles.label} aria-hidden>
            NASHIK &nbsp; / &nbsp; IN
          </span>
        )}
      </div>
    </div>
  );
}
