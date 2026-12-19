"use client";

import { useEffect } from "react";

const KONAMI = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];

export function EasterEggs() {
  useEffect(() => {
    // Console greeting for the curious.
    console.log(
      "%c> whoami\n%cManoj Marmat — I make slow things fast. Poke around.",
      "color:#6366f1;font-family:monospace;font-weight:bold",
      "color:#888;font-family:monospace",
    );

    let idx = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === KONAMI[idx]) {
        idx++;
        if (idx === KONAMI.length) {
          idx = 0;
          document.body.classList.add("konami");
          window.setTimeout(() => document.body.classList.remove("konami"), 3000);
        }
      } else {
        idx = 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}
