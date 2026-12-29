"use client";
import { useEffect, useRef, useState } from "react";
import { InstagramEmbed } from "./InstagramEmbed";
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
export function Gallery({
  photos,
  preview = false,
}: {
  photos: Item[];
  preview?: boolean;
}) {
  const [expanded, expand] = useState(false);
  const mixed = photos.some((p) => instagram(p.imageUrl));
  const limit = 4;
  const visible = preview && !expanded ? photos.slice(0, limit) : photos;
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
    if (dialog.current) {
      dialog.current.scrollTop = 0;
      dialog.current.showModal();
    }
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
          preview
            ? "grid grid-cols-2 items-start gap-3 md:grid-cols-4 md:gap-4"
            : mixed
              ? photos.length === 1
                ? "w-full"
                : "grid grid-cols-1 items-start gap-6 md:grid-cols-2"
              : photos.length === 1
                ? "mx-auto max-w-3xl"
                : photos.length === 2
                  ? "grid grid-cols-2 items-start gap-3"
                  : "columns-2 gap-3 sm:columns-3 [&>*]:mb-3"
        }
      >
        {visible.map((p, i) =>
          instagram(p.imageUrl) ? (
            <article
              key={p.id}
              className="mx-auto w-full min-w-0 max-w-[500px]"
            >
              {active?.id !== p.id && (
                <InstagramEmbed
                  compact={preview}
                  url={p.imageUrl}
                  title={p.title}
                />
              )}
              {preview ? (
                <button
                  type="button"
                  data-music-control
                  className="flex w-full min-h-11 items-center justify-between gap-2 text-left text-sm hover:text-accent"
                  aria-label={"Open Instagram viewer · " + (p.title || i + 1)}
                  onClick={() => choose(i)}
                >
                  <span className="truncate">
                    {p.title || mediaLabel(p.imageUrl)}
                  </span>
                  <span aria-hidden>↗</span>
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 py-3">
                  <div>
                    <h2 className="font-semibold">{p.title}</h2>
                    <p className="text-sm text-muted">{p.caption}</p>
                  </div>
                  <button
                    type="button"
                    data-music-control
                    className="min-h-11 px-2"
                    aria-label={"Open Instagram viewer · " + (p.title || i + 1)}
                    onClick={() => choose(i)}
                  >
                    Expand ↗
                  </button>
                </div>
              )}
            </article>
          ) : (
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
              <span className={preview ? "block aspect-[4/5]" : "block"}>
                <GalleryTile
                  cover={preview}
                  url={p.imageUrl}
                  poster={p.thumbUrl}
                  title={p.title}
                />
              </span>
              {preview
                ? p.title && (
                    <span className="block truncate p-2 text-left text-sm">
                      {p.title}
                    </span>
                  )
                : (p.title || p.caption) && (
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
          ),
        )}
      </div>
      {visible.length < photos.length && (
        <button
          type="button"
          className="mx-auto mt-4 block min-h-11 rounded-full border border-current/20 px-5 text-sm hover:text-accent"
          onClick={() => expand(true)}
        >
          Show {photos.length - visible.length} more ↓
        </button>
      )}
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
              className={
                "mx-auto mt-3 max-w-full px-2 pb-10 text-center " +
                (post ? "w-full" : "w-fit")
              }
            >
              {post ? (
                <InstagramEmbed url={active.imageUrl} title={active.title} />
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
