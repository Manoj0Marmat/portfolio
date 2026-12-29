"use client";
import { useEffect, useRef, useState } from "react";
import { InstagramEmbed } from "./InstagramEmbed";
import styles from "./Gallery.module.css";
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
      <div className={styles.grid} data-count={photos.length}>
        {photos.map((p, i) => {
          const social = instagram(p.imageUrl);
          const label = mediaLabel(p.imageUrl);
          return (
            <article key={p.id} className={styles.card} data-reveal>
              <header className={styles.meta}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {social ? (label === "Instagram reel" ? "Reel" : "Post") : label}
                {social && (
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={"Open on Instagram · " + (p.title || i + 1)}
                  >
                    Instagram ↗
                  </a>
                )}
              </header>
              {social && !p.thumbUrl ? (
                <div className={styles.frame}>
                  {active?.id !== p.id && (
                    <InstagramEmbed tile url={p.imageUrl} title={p.title} />
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  data-music-control
                  className={styles.tile}
                  onClick={() => choose(i)}
                  aria-label={"Open " + label + " · " + (p.title || i + 1)}
                >
                  <GalleryTile
                    cover
                    url={p.imageUrl}
                    poster={p.thumbUrl}
                    title={p.title}
                  />
                </button>
              )}
              <div className={styles.caption}>
                <div>
                  <h3>{p.title || label}</h3>
                  {p.caption && <p>{p.caption}</p>}
                </div>
                <button
                  type="button"
                  data-music-control
                  aria-label={
                    (social ? "Open Instagram viewer" : "Expand " + label) +
                    " · " +
                    (p.title || i + 1)
                  }
                  onClick={() => choose(i)}
                >
                  Expand ↗
                </button>
              </div>
            </article>
          );
        })}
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
