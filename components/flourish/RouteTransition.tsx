"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Curtain reveal between routes. Mounted from app/(public)/template.tsx, which
 * App Router remounts on every navigation — so this panel plays its cover→reveal
 * wipe once per route change (and on first load). It animates its OWN element,
 * never {children}, so RSC streaming can't cause a flash. Reduced-motion → null.
 */
export function RouteTransition() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 bg-accent"
      style={{ transformOrigin: "top" }}
      initial={{ scaleY: 1 }}
      animate={{ scaleY: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
