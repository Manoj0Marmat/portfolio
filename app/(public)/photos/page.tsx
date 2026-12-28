import type { Metadata } from "next";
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
        description="Landscapes and visual studies."
      />
      <Container className="pb-8">
        {albums.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((a, i) => {
              const cover = (
                covers[i].find((photo) => photo.id === a.coverPhotoId) ??
                covers[i][0]
              )?.imageUrl;
              return (
                <Link
                  key={a.id}
                  href={`/photos/${a.slug}`}
                  className="group overflow-hidden rounded-xl border border-white/8"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-white/[0.03]">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover}
                        alt={a.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                      <p className="font-medium">{a.title}</p>
                      <p className="font-mono text-xs text-white/60">
                        {covers[i].length} photo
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
