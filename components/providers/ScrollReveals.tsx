"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// Keep wheel and touch scrolling native. Only animate elements as they enter.
export function ScrollReveals({ children }: { children: ReactNode }) {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    // Reveal anything tagged [data-reveal] as it scrolls into view.
    const ctx = gsap.context(() => {
      const upcoming = gsap.utils
        .toArray<HTMLElement>("[data-reveal]")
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
      ctx.revert();
    };
  }, [path]);

  return <>{children}</>;
}
