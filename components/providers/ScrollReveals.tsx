"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

export function ScrollReveals({ children }: { children: ReactNode }) {
  const path = usePathname();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const lenis = matchMedia("(pointer: fine)").matches
      ? new Lenis({
          smoothWheel: true,
          lerp: 0.16,
          syncTouch: false,
          autoRaf: true,
          prevent: (node) =>
            node.closest("dialog,[data-lenis-prevent]") !== null,
        })
      : null;
    const animations = new Set<Animation>();
    const reveal = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal.unobserve(entry.target);
          const animation = entry.target.animate(
            [
              { opacity: 0.55, transform: "translateY(16px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 460,
              easing: "cubic-bezier(.22,1,.36,1)",
              delay: Math.min(order++, 4) * 55,
              fill: "backwards",
            },
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
      },
      { rootMargin: "0px 0px -3%" },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((node) => reveal.observe(node));
    return () => {
      reveal.disconnect();
      animations.forEach((animation) => animation.cancel());
      lenis?.destroy();
    };
  }, [path, reduced]);
  return <>{children}</>;
}
