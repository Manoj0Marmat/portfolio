"use server";

import { galleryUrl } from "@/lib/gallery";
import { validMedia } from "@/lib/media";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { albums, photos } from "@/lib/db/schema";
import { bool, num, reqStr, str } from "@/lib/form";

function source(fd: FormData) {
  const kind = str(fd, "kind") ?? "photo";
  const imageUrl = galleryUrl(reqStr(fd, "imageUrl"), kind);
  const thumb = str(fd, "thumbUrl");
  const thumbUrl = thumb ? galleryUrl(thumb, "photo") : null;
  if (!imageUrl || (thumb && !thumbUrl))
    throw Error("Choose a supported gallery source and preview.");
  return { imageUrl, thumbUrl };
}
function revalidate() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

export async function createAlbum(fd: FormData) {
  await requireOwner();
  const slug = reqStr(fd, "slug");
  const title = reqStr(fd, "title");
  if (!slug || !title) throw new Error("Slug and title are required.");
  const [row] = await getDb()
    .insert(albums)
    .values({
      slug,
      title,
      description: str(fd, "description"),
      sortOrder: num(fd, "sortOrder"),
      published: bool(fd, "published"),
    })
    .returning({ id: albums.id });
  revalidate();
  redirect(`/admin/photos/${row.id}`);
}

export async function updateAlbum(id: string, fd: FormData) {
  await requireOwner();
  const slug = reqStr(fd, "slug");
  const title = reqStr(fd, "title");
  if (!slug || !title) throw new Error("Slug and title are required.");
  await getDb()
    .update(albums)
    .set({
      slug,
      title,
      description: str(fd, "description"),
      sortOrder: num(fd, "sortOrder"),
      published: bool(fd, "published"),
      updatedAt: new Date(),
    })
    .where(eq(albums.id, id));
  revalidate();
  revalidatePath(`/admin/photos/${id}`);
}

export async function deleteAlbum(id: string) {
  await requireOwner();
  await getDb().delete(albums).where(eq(albums.id, id)); // cascades photos
  revalidate();
  redirect("/admin/photos");
}

export async function addPhoto(albumId: string, fd: FormData) {
  await requireOwner();
  const { imageUrl, thumbUrl } = source(fd);
  await getDb()
    .insert(photos)
    .values({
      albumId,
      imageUrl,
      thumbUrl,
      published: bool(fd, "published"),
      title: str(fd, "title"),
      caption: str(fd, "caption"),
      sortOrder: num(fd, "sortOrder"),
    });
  revalidate();
  revalidatePath(`/admin/photos/${albumId}`);
}

export async function addBatch(albumId: string, urls: string[], start: number) {
  await requireOwner();
  if (
    !Number.isSafeInteger(start) ||
    !Array.isArray(urls) ||
    !urls.length ||
    urls.length > 20 ||
    !urls.every(
      (url) =>
        typeof url === "string" &&
        url.startsWith("/api/media/") &&
        validMedia(url.replace("/api/media/", "portfolio-media/")) &&
        /\.(jpg|png|webp|avif|gif)$/.test(url),
    )
  ) {
    throw new Error("Invalid photo selection.");
  }
  await getDb()
    .insert(photos)
    .values(
      urls.map((imageUrl, i) => ({
        albumId,
        imageUrl,
        sortOrder: start + i,
      })),
    );
  revalidate();
  revalidatePath("/admin/photos/" + albumId);
}

export async function updatePhoto(
  photoId: string,
  albumId: string,
  fd: FormData,
) {
  await requireOwner();
  const { imageUrl, thumbUrl } = source(fd);
  const db = getDb(),
    published = bool(fd, "published");
  const cover = published && bool(fd, "cover");
  const match = and(eq(photos.albumId, albumId), eq(photos.id, photoId));
  await db.batch([
    db
      .update(photos)
      .set({
        imageUrl,
        title: str(fd, "title"),
        caption: str(fd, "caption"),
        sortOrder: num(fd, "sortOrder"),
        published,
        updatedAt: new Date(),
        thumbUrl,
      })
      .where(match),
    db
      .update(albums)
      .set({
        coverPhotoId: cover
          ? photoId
          : sql`nullif(${albums.coverPhotoId},${photoId}::uuid)`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(albums.id, albumId),
          sql`exists (select 1 from ${photos} where ${match})`,
        ),
      ),
  ]);
  revalidate();
  redirect("/admin/photos/" + albumId + "?saved=" + photoId + "#gallery");
}

export async function deletePhoto(photoId: string, albumId: string) {
  await requireOwner();
  const db = getDb();
  await db.batch([
    db
      .delete(photos)
      .where(and(eq(photos.id, photoId), eq(photos.albumId, albumId))),
    db
      .update(albums)
      .set({ coverPhotoId: null })
      .where(and(eq(albums.id, albumId), eq(albums.coverPhotoId, photoId))),
  ]);
  revalidate();
  revalidatePath(`/admin/photos/${albumId}`);
}
