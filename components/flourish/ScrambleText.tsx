"use client";

import { type ElementType, useEffect, useRef } from "react";
import { runScramble } from "@/lib/hooks/useScramble";

/**
 * Renders the FINAL string on the server (SEO-safe, no layout shift, no
 * hydration mismatch) and decodes it on the client. `trigger="mount"` runs once
 * on load; `trigger="inview"` runs when it scrolls into view. Forwards arbitrary
 * props (e.g. data-reveal) to the root element so existing reveal animations
 * still apply. Under reduced-motion it stays the plain final text.
 */
export function ScrambleText({
  children,
  as: Tag = "span",
  trigger = "inview",
  className,
  ...rest
}: {
  children: string;
  as?: ElementType;
  trigger?: "mount" | "inview";
  className?: string;
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const text = String(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;

    if (trigger === "mount") {
      cleanup = runScramble(el, text);
      return () => cleanup?.();
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          cleanup = runScramble(el, text);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cleanup?.();
    };
  }, [text, trigger]);

  return (
    <Tag ref={ref as React.Ref<HTMLElement>} className={className} {...rest}>
      {text}
    </Tag>
  );
}
