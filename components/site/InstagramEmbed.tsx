"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./Gallery.module.css";
import { instagram } from "@/lib/gallery";

export function InstagramEmbed({
  url,
  title,
  compact = false,
  tile = false,
}: {
  url: string;
  compact?: boolean;
  tile?: boolean;
  title?: string | null;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const scaled = compact || tile;
  useEffect(() => {
    if (!scaled || !container.current) return;
    // Keep the provider at a supported width and scale its full measured height.
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [scaled]);
  const post = instagram(url);
  const [attempt, retry] = useState(0);
  const [height, resize] = useState<number>();
  const [slow, warn] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let timer: number | undefined;
    let ready = false;
    const src = instagram(url)?.embed;
    // Browser lazy-loading can still start every Instagram player well below the hero.
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some((entry) => entry.isIntersecting) &&
          src &&
          el.src !== src
        )
          el.src = src;
        if (
          !ready &&
          entries.some((entry) => entry.isIntersecting) &&
          timer === undefined
        )
          timer = window.setTimeout(() => warn(true), 10000);
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(container.current ?? el);
    function onMessage(event: MessageEvent) {
      if (
        event.source !== el?.contentWindow ||
        event.origin !== "https://www.instagram.com"
      )
        return;
      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const h = data?.details?.height;
        if (
          data?.type !== "MEASURE" ||
          !Number.isFinite(h) ||
          h < 150 ||
          h > 4000
        )
          return;
        ready = true;
        clearTimeout(timer);
        resize(Math.ceil(h));
        warn(false);
      } catch {
        /* Ignore unrelated provider messages. */
      }
    }
    window.addEventListener("message", onMessage);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
    };
  }, [attempt, url]);
  if (!post) return null;
  const frameHeight = height ?? 740;
  const scale = tile
    ? Math.min(width / 400, (width * 1.55) / frameHeight)
    : width / 400;
  const ready = !!height && (!scaled || width > 0);
  return (
    <div
      ref={container}
      className="mx-auto w-full min-w-0 max-w-[500px] text-left"
      data-music-control
    >
      {!scaled && (
        <div className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
          <a
            href={post.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            Open on Instagram ↗
          </a>
          <button
            type="button"
            className="min-h-10 px-2"
            onClick={() => {
              warn(false);
              resize(undefined);
              retry(attempt + 1);
            }}
          >
            Reload post
          </button>
        </div>
      )}
      {slow && !scaled && (
        <p role="status" className="mb-3 text-sm">
          If the post is blank, try reloading it or open it on Instagram. Some
          browsers restrict embedded content.
        </p>
      )}
      <div
        className={styles.player}
        data-tile={tile}
        data-ready={ready || (!scaled && slow)}
        style={compact ? { height: frameHeight * scale } : undefined}
      >
        {!ready && (
          <div className={styles.wait} role="status">
            {slow && tile ? (
              <button
                type="button"
                onClick={() => {
                  warn(false);
                  resize(undefined);
                  retry(attempt + 1);
                }}
              >
                Retry Instagram ↻
              </button>
            ) : !compact && !slow ? (
              "Loading Instagram…"
            ) : null}
          </div>
        )}
        <iframe
          ref={frame}
          key={attempt}
          title={title || post.label}
          allow="fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => warn(true)}
          style={{
            height: frameHeight,
            colorScheme: "light",
            ...(scaled && {
              width: 400,
              transformOrigin: tile ? "center" : "top left",
              transform: "scale(" + scale + ")",
            }),
          }}
          className="block w-full rounded-xl border-0 bg-white"
        />
      </div>
    </div>
  );
}
