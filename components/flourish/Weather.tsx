"use client";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { scenes, type Scene } from "@/lib/weather";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import s from "./Weather.module.css";
type Mode = Scene | "auto" | "off";
const key = "portfolio:weather";
const choices = { auto: "Local weather", ...scenes, off: "Off" };
const counts = {
  rain: 57,
  storm: 76,
  snow: 44,
  heat: 17,
  winter: 14,
  autumn: 13,
  spring: 16,
  cloud: 4,
  fog: 5,
  sun: 12,
  night: 38,
};
function Backdrop({ scene }: { scene: Scene }) {
  return (
    <div className={s.sky} data-scene={scene} aria-hidden>
      <div className={s.glow} />
      {Array.from({ length: counts[scene] }, (_, i) => {
        const seed = (n: number) =>
          (((Math.sin(i * 19.3 + n * 74.5) * 10000) % 1) + 1) % 1;
        const style = {
          "--x": (100 * seed(1)).toFixed(2) + "vw",
          "--y": (94 * seed(2)).toFixed(2) + "dvh",
          "--pace": (0.74 + 0.7 * seed(3)).toFixed(3),
          "--size": (0.55 + 0.9 * seed(4)).toFixed(3),
          "--fade": (0.14 + 0.32 * seed(5)).toFixed(3),
          animationDelay: "-" + (seed(6) * 60).toFixed(1) + "s",
        } as CSSProperties;
        return <i key={i} style={style} />;
      })}
    </div>
  );
}
export function Weather({ onScene }: { onScene: (s: Scene) => void }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [live, setLive] = useState<Scene | null>(null);
  const [fallback, setFallback] = useState<Scene>("cloud");
  const [open, toggle] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const frame=requestAnimationFrame(()=>{
    let value = "auto";
    try {
      value = localStorage.getItem(key) ?? "auto";
    } catch {}
    const hour = new Date().getHours();
    setFallback(hour < 6 || hour >= 19 ? "night" : "sun");
    setMode(Object.hasOwn(choices, value) ? (value as Mode) : "auto");
    });
    return ()=>cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (mode !== "auto") return;
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const { scene } = await (
          await fetch("/api/weather", { signal: controller.signal })
        ).json();
        if (!controller.signal.aborted)
          setLive(Object.hasOwn(scenes, scene) ? scene : null);
      } catch {
        /* keep the last known condition */
      }
    }
    void refresh();
    const interval = setInterval(refresh, 30 * 60 * 1000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [mode]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) toggle(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (mode)
      onScene(mode === "auto" || mode === "off" ? (live ?? fallback) : mode);
  }, [mode, live, fallback, onScene]);
  if (!mode) return null;
  const scene = mode === "auto" ? (live ?? fallback) : mode;
  return (
    <>
      {scene !== "off" && <Backdrop key={scene} scene={scene} />}
      <div
        ref={root}
        data-music-control
        className={s.control}
        onKeyDown={(e) => {
          if (e.key === "Escape") toggle(false);
        }}
      >
        {open && (
          <div className={s.panel}>
            <label>
              Atmosphere
              <select
                aria-label="Weather mode"
                value={mode}
                onChange={(e) => {
                  const value = e.target.value as Mode;
                  setMode(value);
                  try {
                    localStorage.setItem(key, value);
                  } catch {}
                }}
              >
                {Object.entries(choices).map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {mode === "auto" && (
              <p>
                {live
                  ? scenes[live] + " · estimated for your area"
                  : "Using local time until weather is available"}
              </p>
            )}
            {reduced && <p>Motion is reduced on this device.</p>}
            <p>
              Local weather uses an approximate area from your network. Data by{" "}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open-Meteo ↗
              </a>
            </p>
          </div>
        )}
        <button
          type="button"
          title="Weather effects"
          aria-label="Weather effects"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M6 17a4 4 0 0 1-.5-8 6 6 0 0 1 11.6 1 3.5 3.5 0 1 1 .6 7H6Z" />
            {scene === "off" ? (
              <path d="M3 3l18 18" />
            ) : scene === "rain" || scene === "storm" ? (
              <path d="M9 20l-1 2m6-2-1 2m6-2-1 2" />
            ) : scene === "snow" ? (
              <path d="M7 21h.5m5 0h.5m5 0h.5" />
            ) : (
              <path d="M16 5a3 3 0 0 1 5 3m-2-6v1m3 2h1" />
            )}
          </svg>
        </button>
      </div>
    </>
  );
}
