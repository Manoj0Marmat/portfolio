"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

/**
 * Smooth scroll (Lenis) + scroll-reveal (GSAP ScrollTrigger), on ONE rAF loop
 * (Lenis driven by gsap.ticker — the 2026-standard setup, avoids double-rAF jank).
 * Fully disabled under prefers-reduced-motion, so content is never hidden.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Reveal anything tagged [data-reveal] as it scrolls into view.
    const ctx = gsap.context(() => {
      const upcoming = gsap.utils.toArray<HTMLElement>("[data-reveal]")
        .filter((el) => el.getBoundingClientRect().top >= window.innerHeight);
      ScrollTrigger.batch(upcoming, {
        start: "top 95%",
        once: true,
        onEnter: (els) =>
          gsap.from(els, {
            y: 12,
            opacity: 0.85,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            overwrite: true,
          }),
      });
    });
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  return <>{children}</>;
}
