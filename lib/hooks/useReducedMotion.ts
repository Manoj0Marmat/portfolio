"use client";

import { useEffect, useState } from "react";

/**
 * Single source of truth for prefers-reduced-motion.
 * SSR returns false (content is never hidden before hydration); the real value
 * is read on mount and kept in sync if the OS setting changes.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
