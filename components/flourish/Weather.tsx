"use client";
import { useState, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { scenes, type Scene } from "@/lib/weather";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import s from "./Weather.module.css";
type Mode = Scene | "auto" | "off";
const key = "portfolio:weather";
const themeKey = "portfolio:theme";
const themes = ["Auto", "Day", "Night"] as const;
const choices = { auto: "Local weather", ...scenes, off: "Off" };
const counts = {
  rain: 62,
  storm: 80,
  snow: 52,
  heat: 17,
  winter: 14,
  autumn: 13,
  spring: 16,
  cloud: 4,
  fog: 5,
  sun: 32,
  night: 64,
};
// Dark-mode extensions (Dark Reader and forks such as Darkling) repaint the
// light palette without understanding it: they can't translate color-mix()
// backgrounds, so the header stays cream while its text turns pale, and SVG
// figures vanish. While one is running the site uses its own Night palette, so
// the extension only ever sees a page that is already dark.
const darkExtensionMarkers = 'meta[name="darkreader"], meta[name="dm"]';
function watchHead(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.head, { childList: true });
  return () => observer.disconnect();
}
const darkExtensionActive = () => document.querySelector(darkExtensionMarkers) !== null;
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
          "--size": (0.78 + 0.95 * seed(4)).toFixed(3),
          "--fade": (0.38 + 0.46 * seed(5)).toFixed(3),
          animationDelay: "-" + (seed(6) * 60).toFixed(1) + "s",
        } as CSSProperties;
        return <i key={i} style={style} />;
      })}
    </div>
  );
}
export function Weather({ onScene }: { onScene: (s: Scene) => void }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [theme, setTheme] = useState<(typeof themes)[number]>("Auto");
  const [live, setLive] = useState<Scene | null>(null);
  const [fallback, setFallback] = useState<Scene>("cloud");
  const [daylight, setDaylight] = useState<boolean | null>(null);
  const [open, toggle] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    function updateClock() {
      const hour = new Date().getHours();
      setFallback(hour < 6 || hour >= 19 ? "night" : "sun");
    }
    const timer = setInterval(updateClock, 60000);
    const frame=requestAnimationFrame(()=>{
    let value = "auto";
    try {
      value = localStorage.getItem(key) ?? "auto";
      const saved = localStorage.getItem(themeKey);
      if (saved === "Day" || saved === "Night") setTheme(saved);
    } catch {}
    try {
      const last = JSON.parse(sessionStorage.getItem("portfolio:sky") ?? "null");
      if (last?.until > Date.now() && Object.hasOwn(scenes, last.scene)) {
        setLive(last.scene);
        if (typeof last.daylight === "boolean") setDaylight(last.daylight);
      }
    } catch {}
    updateClock();
    setMode(Object.hasOwn(choices, value) ? (value as Mode) : "auto");
    });
    return ()=>{ clearInterval(timer); cancelAnimationFrame(frame); };
  }, []);
  const ready = mode !== null;
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    let latest = 0;
    async function refresh() {
      if (document.hidden) return;
      const request = ++latest;
      try {
        const { scene, daylight } = await (
          await fetch("/api/weather", { signal: controller.signal })
        ).json();
        if (request === latest && !controller.signal.aborted && Object.hasOwn(scenes, scene)) {
          setLive(scene);
          setDaylight(typeof daylight === "boolean" ? daylight : null);
          try {
            sessionStorage.setItem("portfolio:sky", JSON.stringify({ scene, daylight, until: Date.now() + 900000 }));
          } catch {}
        }
      } catch {
        /* keep the last known condition */
      }
    }
    document.addEventListener("visibilitychange", refresh);
    void refresh();
    const interval = setInterval(refresh, 15 * 60 * 1000);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      controller.abort();
      clearInterval(interval);
    };
  }, [ready]);
  const darkExtension = useSyncExternalStore(watchHead, darkExtensionActive, () => false);
  const day = !darkExtension && (theme === "Auto" ? (daylight ?? fallback === "sun") : theme === "Day");
  useLayoutEffect(() => {
    if (!mode) return;
    document.documentElement.dataset.light = day ? "day" : "night";
    return () => { delete document.documentElement.dataset.light; };
  }, [day, mode]);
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
  const sky = mode === "auto" && scene === "night" && day ? "sun"
    : mode === "auto" && scene === "sun" && !day ? "night" : scene;
  return (
    <>
      {sky !== "off" && <Backdrop key={sky} scene={sky} />}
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
            <div className={s.themes} role="group" aria-label="Theme">
              {themes.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={theme === name}
                  onClick={() => {
                    setTheme(name);
                    try {
                      localStorage.setItem(themeKey, name);
                    } catch {}
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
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
            <p>{day ? "Day" : "Night"} theme · {sky === "off" ? "Effects off" : scenes[sky]}</p>
            {darkExtension && (
              <p>A dark-mode browser extension is on, so the site keeps its Night theme.</p>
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
