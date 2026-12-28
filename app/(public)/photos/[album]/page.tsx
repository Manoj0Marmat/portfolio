import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/Gallery";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAlbum, getAlbumPhotos, getAlbums } from "@/lib/db/queries";

export const revalidate = 60;

export async function generateStaticParams() {
  const albums = await getAlbums();
  return albums.map((a) => ({ album: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ album: string }>;
}): Promise<Metadata> {
  const { album } = await params;
  const a = await getAlbum(album);
  return { title: a?.title ?? "Album" };
}

export default async function AlbumPage({
  params,
}: {
  params: Promise<{ album: string }>;
}) {
  const { album } = await params;
  const a = await getAlbum(album);
  if (!a || !a.published) notFound();

  const photos = await getAlbumPhotos(a.id);

  return (
    <>
      <PageHeader
        eyebrow="Album"
        title={a.title}
        description={a.description ?? undefined}
      />
      <Container className="pb-8">
        {photos.length > 0 ? (
          <Gallery
            photos={photos.map((p) => ({
              id: p.id,
              imageUrl: p.imageUrl,
              thumbUrl: p.thumbUrl,
              title: p.title,
              caption: p.caption,
            }))}
          />
        ) : (
          <p className="text-muted">No items in this album yet.</p>
        )}
      </Container>
    </>
  );
}
