import { AlbumFolders } from "./AlbumFolders";
import Link from "next/link";
import { getPhotoJournal } from "@/lib/db/queries";
import { Container } from "@/components/ui/Container";
import { Gallery } from "./Gallery";

export async function PhotoJournal({ home = false }: { home?: boolean }) {
  const albums = await getPhotoJournal();
  if (!albums.length)
    return home ? null : (
      <Container className="pb-12 text-center text-muted">
        My first collection is coming soon.
      </Container>
    );
  const shown = home ? albums.slice(0, 3) : albums;
  return (
    <Container className={home ? "py-12" : "pb-20"}>
      {home && (
        <div className="mb-8 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">Photography</h2>
          <Link href="/photos" className="text-sm text-muted hover:text-accent">
            All albums →
          </Link>
        </div>
      )}
      {home ? (
        <AlbumFolders albums={shown} />
      ) : (
        <div className="grid items-start gap-x-6 gap-y-12 md:grid-cols-2">
          {shown.map(({ id, slug, title, items }) => (
            <section
              key={id}
              aria-label={title}
              className={
                items.length > 1 || shown.length === 1
                  ? "min-w-0 md:col-span-2"
                  : "min-w-0"
              }
            >
              <Link
                href={"/photos/" + slug}
                className="group mb-3 flex min-h-14 items-center justify-between gap-3 border-t border-current/15 pt-3 hover:text-accent"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="break-words text-xl font-semibold tracking-tight">
                    {title}
                  </h3>
                  <span className="rounded-full bg-current/5 px-2.5 py-1 font-mono text-xs text-muted">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <span className="shrink-0 text-sm">View album ↗</span>
              </Link>
              <Gallery photos={items} />
            </section>
          ))}
        </div>
      )}
    </Container>
  );
}
