import Link from "next/link";

import type { getPhotoJournal } from "@/lib/db/queries";
import { instagram } from "@/lib/gallery";

import { GalleryTile } from "./GalleryTile";
import { InstagramEmbed } from "./InstagramEmbed";
import styles from "./AlbumFolders.module.css";

export function AlbumFolders({
  albums,
}: {
  albums: Awaited<ReturnType<typeof getPhotoJournal>>;
}) {
  return (
    <div className={styles.shelf}>
      {albums.map(({ id, slug, title, items }) => (
        <div key={id} data-reveal className={styles.folder}>
          <div inert aria-hidden="true" className={styles.stack}>
            {items.slice(0, 3).map((item, index) => (
              <div key={item.id} className={styles.print}>
                {instagram(item.imageUrl) && !item.thumbUrl ? (
                  index === 0 ? (
                    <InstagramEmbed
                      compact
                      url={item.imageUrl}
                      title={item.title}
                    />
                  ) : (
                    <div className={styles.backing} />
                  )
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
          <Link href={"/photos/" + slug} data-music-control>
            <span className={styles.front}>
              <span className="min-w-0">
                <strong className="block truncate">{title}</strong>
                <span className="block font-mono text-xs">
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
              </span>
              <span aria-hidden className="text-xl">
                ↗
              </span>
            </span>
          </Link>
        </div>
      ))}
    </div>
  );
}
