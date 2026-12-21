"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

/**
 * Thin accent bar at the top that fills as the page scrolls. Driven by a single
 * ScrollTrigger (reuses the shared ticker Lenis already runs) and animates only
 * transform: scaleX → GPU, no layout. Skipped under reduced-motion.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
      },
    });
    return () => st.kill();
  }, []);

  return (
    <div
      aria-hidden
      ref={barRef}
      className="fixed left-0 top-0 z-[55] h-[2px] w-full origin-left scale-x-0 bg-accent"
    />
  );
}
