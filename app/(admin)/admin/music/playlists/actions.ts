"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { opening } from "@/lib/opening";
import { tracks, playlists, playlistTracks } from "@/lib/db/schema";
import { bool, num, reqStr, str } from "@/lib/form";

function parse(fd: FormData) {
  return {
    name: reqStr(fd, "name"),
    slug: reqStr(fd, "slug"),
    description: str(fd, "description"),
    category: reqStr(fd, "category") || "favorites",
    isDefault: bool(fd, "isDefault"),
    defaultVolume: num(fd, "defaultVolume", 60),
    sortOrder: num(fd, "sortOrder"),
  };
}

function rev() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/music");
}

export async function createPlaylist(fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.name || !d.slug) throw new Error("Name and slug are required.");
  const [row] = await getDb()
    .insert(playlists)
    .values(d)
    .returning({ id: playlists.id });
  rev();
  redirect(`/admin/music/playlists/${row.id}`);
}

export async function updatePlaylist(id: string, fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.name || !d.slug) throw new Error("Name and slug are required.");
  await getDb()
    .update(playlists)
    .set({ ...d, updatedAt: new Date() })
    .where(eq(playlists.id, id));
  rev();
  revalidatePath(`/admin/music/playlists/${id}`);
}

export async function deletePlaylist(id: string) {
  await requireOwner();
  await getDb().delete(playlists).where(eq(playlists.id, id));
  rev();
  redirect("/admin/music");
}

export async function addTrackToPlaylist(playlistId: string, fd: FormData) {
  await requireOwner();
  const trackId = reqStr(fd, "trackId");
  if (!trackId) return;
  if (trackId === opening.id)
    await getDb().insert(tracks).values(opening).onConflictDoNothing();
  const [{ c }] = await getDb()
    .select({ c: sql<number>`count(*)` })
    .from(playlistTracks)
    .where(eq(playlistTracks.playlistId, playlistId));
  await getDb()
    .insert(playlistTracks)
    .values({ playlistId, trackId, position: Number(c ?? 0) })
    .onConflictDoNothing();
  rev();
  revalidatePath(`/admin/music/playlists/${playlistId}`);
}

export async function removeTrackFromPlaylist(
  playlistId: string,
  trackId: string,
) {
  await requireOwner();
  await getDb()
    .delete(playlistTracks)
    .where(
      and(
        eq(playlistTracks.playlistId, playlistId),
        eq(playlistTracks.trackId, trackId),
      ),
    );
  rev();
  revalidatePath(`/admin/music/playlists/${playlistId}`);
}
