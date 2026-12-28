"use client";

import { useCallback, useEffect, useState } from "react";

type GalleryPhoto = {
  id: string;
  imageUrl: string;
  title: string | null;
  caption: string | null;
};

export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [idx, setIdx] = useState<number | null>(null);

  const close = useCallback(() => setIdx(null), []);
  const prev = useCallback(
    () =>
      setIdx((i) => (i === null ? i : (i + photos.length - 1) % photos.length)),
    [photos.length],
  );
  const next = useCallback(
    () => setIdx((i) => (i === null ? i : (i + 1) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, close, prev, next]);

  const active = idx === null ? null : photos[idx];

  return (
    <>
      <div
        className={
          photos.length === 1
            ? "mx-auto max-w-3xl"
            : "columns-2 gap-3 sm:columns-3 [&>*]:mb-3"
        }
      >
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setIdx(i)}
            className="block w-full overflow-hidden rounded-lg border border-white/8"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.imageUrl}
              alt={p.title ?? ""}
              loading="lazy"
              className="max-h-[72svh] w-full object-contain transition-transform duration-500 hover:scale-[1.03]"
            />
            {(p.title || p.caption) && (
              <span className="block bg-white/5 p-3 text-left">
                <span className="block font-medium">{p.title}</span>
                {p.caption && (
                  <span className="mt-1 block text-sm text-muted">
                    {p.caption}
                  </span>
                )}
              </span>
            )}
          </button>
        ))}
      </div>

      {active ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 h-10 w-10 rounded-full text-2xl text-white/70 hover:text-white"
          >
            ×
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Previous"
            className="absolute left-4 h-12 w-12 rounded-full text-3xl text-white/70 hover:text-white"
          >
            ‹
          </button>
          <figure
            className="max-h-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.imageUrl}
              alt={active.title ?? ""}
              className="max-h-[82vh] w-auto rounded-lg object-contain"
            />
            {active.title || active.caption ? (
              <figcaption className="mt-3 text-center text-sm text-white/70">
                {active.title ? (
                  <span className="font-medium">{active.title}</span>
                ) : null}
                {active.caption ? (
                  <span className="block text-white/50">{active.caption}</span>
                ) : null}
              </figcaption>
            ) : null}
          </figure>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next"
            className="absolute right-4 h-12 w-12 rounded-full text-3xl text-white/70 hover:text-white"
          >
            ›
          </button>
        </div>
      ) : null}
    </>
  );
}
