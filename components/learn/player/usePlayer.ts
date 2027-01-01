"use client";

import { useCallback, useEffect, useState, type KeyboardEvent } from "react";

/**
 * Drives a list of precomputed frames. Because every frame is a full snapshot,
 * stepping back is exact: the player only ever changes an index. The stored
 * index is clamped at render time, so loading a shorter script needs no sync.
 */
export function usePlayer(count: number, baseMs = 1500, initialIndex = 0) {
  const [raw, setRaw] = useState(initialIndex);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = Math.max(0, count - 1);
  const index = Math.max(0, Math.min(raw, last));
  const running = playing && index < last;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      setRaw(index + 1);
      if (index + 1 >= last) setPlaying(false);
    }, baseMs / speed);
    return () => window.clearTimeout(t);
  }, [running, index, last, speed, baseMs]);

  const go = useCallback((i: number) => setRaw(Math.max(0, i)), []);
  /** Jump to a frame (even one only a newly loaded script has) and optionally play on. */
  const jump = useCallback((i: number, autoplay: boolean) => {
    setRaw(Math.max(0, i));
    setPlaying(autoplay);
  }, []);
  const play = useCallback(() => {
    if (index >= last) setRaw(0);
    setPlaying(true);
  }, [index, last]);
  const pause = useCallback(() => setPlaying(false), []);
  const step = useCallback(
    (d: number) => {
      setPlaying(false);
      setRaw(Math.max(0, Math.min(last, index + d)));
    },
    [index, last],
  );

  /** Space plays/pauses on the stage itself; arrows, Home and End step from anywhere in it. */
  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      const el = e.target as HTMLElement;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return;
      const onButton = el.tagName === "BUTTON";
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(last);
      else if (e.key === " " && !onButton) {
        if (running) pause();
        else play();
      } else return;
      e.preventDefault();
    },
    [step, go, last, running, pause, play],
  );

  return { index, playing: running, speed, setSpeed, go, jump, play, pause, step, last, onKeyDown };
}

export type Player = ReturnType<typeof usePlayer>;
