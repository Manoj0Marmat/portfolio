"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

/**
 * Two counter-rotating SVG text rings that orbit the hero portrait — the
 * "kinetic seal" signature. Rendered as a sibling of the portrait (which is
 * overflow-hidden) so the glyphs aren't clipped. pointer-events-none so the
 * portrait's own hover effects keep working. Rotation via GSAP so hover can ramp
 * the speed; a reduced-motion check leaves the rings static.
 */
const OUTER = "SOFTWARE · DATABASE · PERFORMANCE · ";
const INNER = "· MANOJ MARMAT ";

export function HeroTextRing() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<SVGSVGElement>(null);
  const innerRef = useRef<SVGSVGElement>(null);
  const tweens = useRef<gsap.core.Tween[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tws: gsap.core.Tween[] = [];
    if (outerRef.current)
      tws.push(
        gsap.to(outerRef.current, {
          rotation: 360,
          duration: 28,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        }),
      );
    if (innerRef.current)
      tws.push(
        gsap.to(innerRef.current, {
          rotation: -360,
          duration: 34,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        }),
      );
    tweens.current = tws;

    // Ramp the spin while the portrait (our parent) is hovered.
    const parent = wrapRef.current?.parentElement;
    const ramp = (ts: number) => () =>
      tws.forEach((t) => gsap.to(t, { timeScale: ts, duration: 0.6, ease: "power2.out" }));
    const enter = ramp(2.4);
    const leave = ramp(1);
    parent?.addEventListener("pointerenter", enter);
    parent?.addEventListener("pointerleave", leave);

    return () => {
      tws.forEach((t) => t.kill());
      parent?.removeEventListener("pointerenter", enter);
      parent?.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[134%] -translate-x-1/2 -translate-y-1/2"
    >
      <svg ref={outerRef} viewBox="0 0 600 600" className="absolute inset-0 h-full w-full">
        <defs>
          <path id="ringOuter" d="M300,60 a240,240 0 1,1 -0.01,0" fill="none" />
        </defs>
        <text
          className="fill-accent font-mono uppercase"
          style={{ fontSize: 23, letterSpacing: "0.3em" }}
        >
          <textPath href="#ringOuter">{OUTER.repeat(3)}</textPath>
        </text>
      </svg>
      <svg ref={innerRef} viewBox="0 0 600 600" className="absolute inset-0 h-full w-full">
        <defs>
          <path id="ringInner" d="M300,135 a165,165 0 1,1 -0.01,0" fill="none" />
        </defs>
        <text
          className="fill-white/25 font-mono uppercase"
          style={{ fontSize: 14, letterSpacing: "0.35em" }}
        >
          <textPath href="#ringInner">{INNER.repeat(5)}</textPath>
        </text>
      </svg>
    </div>
  );
}
