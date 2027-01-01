"use client";

/** Loads a scene preset into the topic's stage and scrolls to it. */
export function PlayDemo({ demo, label }: { demo: string; label: string }) {
  return (
    <button
      type="button"
      data-learn-quiet
      className="ctrl min-h-9 gap-1.5 text-xs"
      aria-label={`Play in the scene: ${label}`}
      onClick={() => {
        window.dispatchEvent(new CustomEvent("learn:demo", { detail: demo }));
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("scene")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
      Play in the scene
    </button>
  );
}
