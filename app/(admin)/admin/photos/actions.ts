"use server";

import { validMedia } from "@/lib/media";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { albums, photos } from "@/lib/db/schema";
import { bool, num, reqStr, str } from "@/lib/form";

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
  const imageUrl = reqStr(fd, "imageUrl");
  if (!imageUrl) throw new Error("An image is required.");
  await getDb().insert(photos).values({
    albumId,
    imageUrl,
    title: str(fd, "title"),
    caption: str(fd, "caption"),
    sortOrder: num(fd, "sortOrder"),
  });
  revalidate();
  revalidatePath(`/admin/photos/${albumId}`);
}

export async function addBatch(albumId: string, urls: string[], start: number) {
  await requireOwner();
  if (!Number.isSafeInteger(start) || !Array.isArray(urls) || !urls.length || urls.length > 20 ||
    !urls.every(url => typeof url === "string" && url.startsWith("/api/media/") &&
      validMedia(url.replace("/api/media/", "portfolio-media/")) && /\.(jpg|png|webp|avif|gif)$/.test(url))) {
    throw new Error("Invalid photo selection.");
  }
  await getDb().insert(photos).values(urls.map((imageUrl, i) => ({
    albumId, imageUrl, sortOrder: start + i,
  })));
  revalidate();
  revalidatePath("/admin/photos/" + albumId);
}

export async function deletePhoto(photoId: string, albumId: string) {
  await requireOwner();
  await getDb().delete(photos).where(eq(photos.id, photoId));
  revalidate();
  revalidatePath(`/admin/photos/${albumId}`);
}
