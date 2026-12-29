"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { getPhotoJournal } from "@/lib/db/queries";
import { instagram } from "@/lib/gallery";
import { Gallery } from "./Gallery";
import { GalleryTile } from "./GalleryTile";
import { InstagramEmbed } from "./InstagramEmbed";
import styles from "./AlbumFolders.module.css";

export function AlbumFolders({
  albums,
}: {
  albums: Awaited<ReturnType<typeof getPhotoJournal>>;
}) {
  const [selected, select] = useState<string>();
  const panel = useId();
  const active = albums.find((album) => album.id === selected);
  return (
    <>
      <div className={styles.shelf}>
        {albums.map(({ id, title, items }) => (
          <div key={id} className={styles.folder}>
            <div inert aria-hidden="true" className={styles.stack}>
              {items.slice(0, 3).map((item) => (
                <div key={item.id} className={styles.print}>
                  {instagram(item.imageUrl) && !item.thumbUrl ? (
                    <InstagramEmbed
                      compact
                      url={item.imageUrl}
                      title={item.title}
                    />
                  ) : (
                    <GalleryTile
                      cover
                      url={item.imageUrl}
                      poster={item.thumbUrl}
                      title={item.title}
                    />
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              data-music-control
              aria-expanded={selected === id}
              aria-controls={panel}
              onClick={() => select(selected === id ? undefined : id)}
            >
              <span className={styles.front}>
                <span className="min-w-0">
                  <strong className="block truncate">{title}</strong>
                  <span className="block font-mono text-xs">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </span>
                <span aria-hidden className="text-xl">
                  {selected === id ? "−" : "+"}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>
      <div id={panel} hidden={!active}>
        {active && (
          <section key={active.id} aria-label={active.title}>
            <Link
              href={"/photos/" + active.slug}
              className="my-4 flex min-h-11 items-center justify-between gap-3 hover:text-accent"
            >
              <h3 className="truncate text-xl font-semibold">{active.title}</h3>
              <span className="shrink-0 text-sm">View album ↗</span>
            </Link>
            <Gallery photos={active.items} preview />
          </section>
        )}
      </div>
    </>
  );
}
