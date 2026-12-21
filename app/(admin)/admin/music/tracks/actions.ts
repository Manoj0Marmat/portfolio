"use server";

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
    license: reqStr(fd, "license") || "owned",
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
  if (!d.title || !d.audioUrl) throw new Error("Title and audio URL are required.");
  if (!d.license) throw new Error("A license is required for public audio.");
  await getDb().insert(tracks).values(d);
  rev();
  redirect("/admin/music");
}

export async function updateTrack(id: string, fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.title || !d.audioUrl) throw new Error("Title and audio URL are required.");
  await getDb()
    .update(tracks)
    .set({ ...d, updatedAt: new Date() })
    .where(eq(tracks.id, id));
  rev();
  redirect("/admin/music");
}

export async function deleteTrack(id: string) {
  await requireOwner();
  await getDb().delete(tracks).where(eq(tracks.id, id));
  rev();
  redirect("/admin/music");
}
