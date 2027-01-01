"use client";

import type { Player } from "./usePlayer";

const icon = {
  first: "M6 5v14M18 5 9 12l9 7z",
  prev: "M15 5 8 12l7 7",
  next: "m9 5 7 7-7 7",
  last: "M18 5v14M6 5l9 7-9 7z",
  play: "M8 5v14l11-7z",
  pause: "M8 5v14M16 5v14",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function Controls({ p }: { p: Player }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="ctrl" onClick={() => p.go(0)} disabled={p.index === 0} aria-label="Back to the first step">
        <Icon d={icon.first} />
      </button>
      <button type="button" className="ctrl" onClick={() => p.step(-1)} disabled={p.index === 0} aria-label="Previous step">
        <Icon d={icon.prev} />
      </button>
      <button
        type="button"
        className="ctrl gap-2 px-5"
        onClick={() => (p.playing ? p.pause() : p.play())}
        aria-label={p.playing ? "Pause" : "Play"}
      >
        <Icon d={p.playing ? icon.pause : icon.play} />
        <span className="text-sm">{p.playing ? "Pause" : "Play"}</span>
      </button>
      <button type="button" className="ctrl" onClick={() => p.step(1)} disabled={p.index >= p.last} aria-label="Next step">
        <Icon d={icon.next} />
      </button>
      <button type="button" className="ctrl" onClick={() => p.go(p.last)} disabled={p.index >= p.last} aria-label="Jump to the last step">
        <Icon d={icon.last} />
      </button>
      <div role="group" aria-label="Speed" className="flex gap-1">
        {[0.5, 1, 2].map((s) => (
          <button
            key={s}
            type="button"
            className="ctrl min-w-0 px-2.5 font-mono text-xs"
            aria-pressed={p.speed === s}
            onClick={() => p.setSpeed(s)}
          >
            {s}×
          </button>
        ))}
      </div>
      <span className="ml-auto font-mono text-xs text-muted tabular-nums">
        Step {p.index + 1} / {p.last + 1}
      </span>
    </div>
  );
}
