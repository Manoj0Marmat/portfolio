"use server";

import { opening } from "@/lib/opening";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { tracks } from "@/lib/db/schema";
import { bool, num, reqStr, str } from "@/lib/form";

function parse(fd: FormData) {
  const duration = num(fd, "durationSec");
  return {
    title: reqStr(fd, "title"),
    artist: str(fd, "artist"),
    album: str(fd, "album"),
    audioUrl: reqStr(fd, "audioUrl"),
    coverUrl: str(fd, "coverUrl"),
    durationSec: duration > 0 ? duration : null,
    license: reqStr(fd, "license"),
    licenseUrl: str(fd, "licenseUrl"),
    attribution: str(fd, "attribution"),
    sortOrder: num(fd, "sortOrder"),
    published: bool(fd, "published"),
  };
}

function rev() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/music");
}

export async function createTrack(fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.title || !d.audioUrl)
    throw new Error("Title and audio URL are required.");
  if (!d.license) throw new Error("A license is required for public audio.");
  await getDb().insert(tracks).values(d);
  rev();
  redirect("/admin/music?saved=created");
}

export async function updateTrack(id: string, fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.title || !d.audioUrl)
    throw new Error("Title and audio URL are required.");
  if (!d.license) throw new Error("A license is required.");
  if (id === opening.id) {
    await getDb()
      .insert(tracks)
      .values({ ...d, id })
      .onConflictDoUpdate({
        target: tracks.id,
        set: { ...d, updatedAt: new Date() },
      });
  } else
    await getDb()
      .update(tracks)
      .set({ ...d, updatedAt: new Date() })
      .where(eq(tracks.id, id));
  rev();
  redirect("/admin/music?saved=updated");
}

export async function deleteTrack(id: string) {
  await requireOwner();
  if (id === opening.id)
    throw new Error("Unpublish the bundled track instead.");
  await getDb().delete(tracks).where(eq(tracks.id, id));
  rev();
  redirect("/admin/music");
}
