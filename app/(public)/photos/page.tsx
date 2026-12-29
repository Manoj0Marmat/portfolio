import type { Metadata } from "next";
import { instagram } from "@/lib/gallery";
import { InstagramEmbed } from "@/components/site/InstagramEmbed";
import { GalleryTile } from "@/components/site/GalleryTile";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAlbumPhotos, getAlbums } from "@/lib/db/queries";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Photography",
  description: "Photography — through the lens.",
};

export default async function PhotosPage() {
  const all = await getAlbums();
  const groups = await Promise.all(all.map((a) => getAlbumPhotos(a.id)));
  const albums = all.filter((_, i) => groups[i].length);
  const covers = groups.filter((group) => group.length);

  return (
    <>
      <PageHeader
        eyebrow="Photography"
        title="Photo journal"
        description="Photographs, reels and short films."
      />
      <Container className="pb-8">
        {albums.length > 0 ? (
          <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            {albums.map((a, i) => {
              const cover =
                covers[i].find((photo) => photo.id === a.coverPhotoId) ??
                covers[i][0];
              if (cover && !cover.thumbUrl && instagram(cover.imageUrl))
                return (
                  <article key={a.id} className="min-w-0">
                    <Link
                      className="flex min-h-11 items-center justify-between font-semibold"
                      href={`/photos/${a.slug}`}
                    >
                      {a.title} <span className="text-sm">View album ↗</span>
                    </Link>
                    <InstagramEmbed title={a.title} url={cover.imageUrl} />
                  </article>
                );
              return (
                <Link
                  key={a.id}
                  href={`/photos/${a.slug}`}
                  className="group overflow-hidden rounded-xl border border-white/8"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-white/[0.03]">
                    {cover && (
                      <GalleryTile
                        cover
                        url={cover.imageUrl}
                        poster={cover.thumbUrl}
                        title={a.title}
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
                      <p className="font-medium">{a.title}</p>
                      <p className="font-mono text-xs text-white/60">
                        {covers[i].length} item
                        {covers[i].length === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-white/10 p-8 text-center text-muted">
            My first collection is coming soon.
          </p>
        )}
      </Container>
    </>
  );
}
