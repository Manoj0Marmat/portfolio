"use client";

import { useEffect } from "react";
import { rememberTopic } from "@/lib/learn/store";

/** Remembers the last topics opened on this device, for "continue where you left off". */
export function RecentTopic({ track, slug, short }: { track: string; slug: string; short: string }) {
  useEffect(() => {
    rememberTopic({ track, slug, short });
  }, [track, slug, short]);
  return null;
}
