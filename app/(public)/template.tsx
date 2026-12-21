"use client";

import type { ReactNode } from "react";
import { RouteTransition } from "@/components/flourish/RouteTransition";

/**
 * A template (not a layout) remounts on every navigation — the trigger for the
 * route curtain. Public pages only; /cv and /admin have no template, so they
 * stay transition-free.
 */
export default function PublicTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <RouteTransition />
      {children}
    </>
  );
}
