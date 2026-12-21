"use client";

import type { ReactNode } from "react";
import { useMagnetic } from "@/lib/hooks/useMagnetic";

/**
 * Client leaf that gives its children a magnetic hover. Wraps server-rendered
 * links/buttons (e.g. the hero CTAs) without turning the parent into a client
 * component. inline-block so the transform applies.
 */
export function MagneticButton({
  children,
  className,
  strength,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useMagnetic<HTMLSpanElement>(strength);
  return (
    <span ref={ref} className={`inline-block ${className ?? ""}`}>
      {children}
    </span>
  );
}
