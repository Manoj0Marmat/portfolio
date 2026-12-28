"use client";
import { useEffect, useRef, useState } from "react";
import { GalleryTile } from "./GalleryTile";
import { instagram, kindOf, mediaLabel } from "@/lib/gallery";
import { usePlayer } from "@/stores/playerStore";

type Item = {
  id: string;
  imageUrl: string;
  thumbUrl: string | null;
  title: string | null;
  caption: string | null;
};
export function Gallery({ photos }: { photos: Item[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [idx, set] = useState<number | null>(null);
  const active = idx === null ? null : photos[idx];
  const post = active && instagram(active.imageUrl);
  function choose(i: number) {
    const index = (i + photos.length) % photos.length;
    const player = usePlayer.getState();
    if (kindOf(photos[index].imageUrl) !== "photo" && player.isPlaying)
      player.toggle();
    set(index);
    dialog.current?.showModal();
  }
  useEffect(() => {
    if (!active) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, [active]);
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
            data-music-control
            aria-label={
              "Open " + mediaLabel(p.imageUrl) + " · " + (p.title || i + 1)
            }
            onClick={() => choose(i)}
            className="group block w-full break-inside-avoid overflow-hidden rounded-xl border border-white/10 hover:border-orange-300/50"
          >
            <GalleryTile url={p.imageUrl} poster={p.thumbUrl} title={p.title} />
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
      <dialog
        ref={dialog}
        data-music-control
        data-lenis-prevent=""
        aria-label="Gallery viewer"
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none overflow-auto bg-black/95 text-white backdrop:bg-black/80"
        onClose={() => set(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLVideoElement || idx === null) return;
          if (e.key === "ArrowRight") choose(idx + 1);
          if (e.key === "ArrowLeft") choose(idx - 1);
        }}
      >
        {active && idx !== null && (
          <>
            <div className="sticky top-0 z-10 flex items-center justify-center gap-3 bg-black/90 py-1">
              {photos.length > 1 && (
                <>
                  <button
                    className="size-11 text-3xl"
                    aria-label="Previous"
                    onClick={() => choose(idx - 1)}
                  >
                    ‹
                  </button>
                  <span>
                    {idx + 1} / {photos.length}
                  </span>
                  <button
                    className="size-11 text-3xl"
                    aria-label="Next"
                    onClick={() => choose(idx + 1)}
                  >
                    ›
                  </button>
                </>
              )}
              <button
                className="h-11 px-4"
                onClick={() => dialog.current?.close()}
              >
                Close ×
              </button>
            </div>
            <figure
              key={active.id}
              className="mx-auto mt-3 w-fit max-w-full px-2 pb-10 text-center"
            >
              {post ? (
                <>
                  <iframe
                    title={active.title || post.label}
                    src={post.embed}
                    allow="fullscreen; encrypted-media; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="no-referrer"
                    className="h-[min(70dvh,820px)] w-[min(96vw,470px)] rounded-xl bg-white"
                  />
                  <a
                    href={post.href}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="inline-block py-3 text-orange-300"
                  >
                    Open on Instagram ↗
                  </a>
                </>
              ) : kindOf(active.imageUrl) === "video" ? (
                <video
                  controls
                  playsInline
                  preload="metadata"
                  src={active.imageUrl}
                  poster={active.thumbUrl ?? undefined}
                  className="max-h-[75dvh] w-[min(92vw,1000px)] rounded-xl"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={active.imageUrl}
                  alt={active.title ?? ""}
                  className="mx-auto max-h-[76dvh] max-w-[94vw] rounded-xl object-contain"
                />
              )}
              <figcaption className="mx-auto mt-2 max-w-lg text-sm">
                {active.title}
                <span className="mt-1 block text-muted">{active.caption}</span>
              </figcaption>
            </figure>
          </>
        )}
      </dialog>
    </>
  );
}
