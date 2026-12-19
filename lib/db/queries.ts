import { and, asc, desc, eq, inArray } from "drizzle-orm";
import {
  FALLBACK_ABOUT,
  FALLBACK_CONTACT,
  FALLBACK_SETTINGS,
} from "@/lib/site";
import { getDb } from "./index";
import {
  about,
  albums,
  contact,
  messages,
  photos,
  playlists,
  playlistTracks,
  projects,
  posts,
  siteSettings,
  tracks,
  type About,
  type Album,
  type Contact,
  type Photo,
  type Playlist,
  type Post,
  type Project,
  type SiteSettings,
  type Track,
} from "./schema";

/**
 * Every read is wrapped: if the DB is unconfigured or a query fails, we log and
 * return a safe fallback so the public site never crashes. Real data wins.
 */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[db] falling back:", (err as Error).message);
    }
    return fallback;
  }
}

/* ── singletons ────────────────────────────────────────────── */

export function getSettings(): Promise<SiteSettings> {
  return safe(async () => {
    const [row] = await getDb().select().from(siteSettings).limit(1);
    return row ?? FALLBACK_SETTINGS;
  }, FALLBACK_SETTINGS);
}

export function getAbout(): Promise<About> {
  return safe(async () => {
    const [row] = await getDb().select().from(about).limit(1);
    return row ?? FALLBACK_ABOUT;
  }, FALLBACK_ABOUT);
}

export function getContact(): Promise<Contact> {
  return safe(async () => {
    const [row] = await getDb().select().from(contact).limit(1);
    return row ?? FALLBACK_CONTACT;
  }, FALLBACK_CONTACT);
}

/* ── projects ──────────────────────────────────────────────── */

export function getProjects(): Promise<Project[]> {
  return safe(
    () =>
      getDb()
        .select()
        .from(projects)
        .where(eq(projects.status, "published"))
        .orderBy(asc(projects.sortOrder), desc(projects.createdAt)),
    [],
  );
}

export function getFeaturedProjects(): Promise<Project[]> {
  return safe(
    () =>
      getDb()
        .select()
        .from(projects)
        .where(and(eq(projects.status, "published"), eq(projects.featured, true)))
        .orderBy(asc(projects.sortOrder)),
    [],
  );
}

export function getProjectsByIds(ids: string[]): Promise<Project[]> {
  if (ids.length === 0) return Promise.resolve([]);
  return safe(
    () => getDb().select().from(projects).where(inArray(projects.id, ids)),
    [],
  );
}

export function getProject(slug: string): Promise<Project | null> {
  return safe(async () => {
    const [row] = await getDb()
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    return row ?? null;
  }, null);
}

/* ── blog ──────────────────────────────────────────────────── */

export function getPublishedPosts(): Promise<Post[]> {
  return safe(
    () =>
      getDb()
        .select()
        .from(posts)
        .where(eq(posts.status, "published"))
        .orderBy(desc(posts.publishedAt), desc(posts.createdAt)),
    [],
  );
}

export function getPost(slug: string): Promise<Post | null> {
  return safe(async () => {
    const [row] = await getDb().select().from(posts).where(eq(posts.slug, slug)).limit(1);
    return row ?? null;
  }, null);
}

/* ── photography ───────────────────────────────────────────── */

export function getAlbums(): Promise<Album[]> {
  return safe(
    () =>
      getDb()
        .select()
        .from(albums)
        .where(eq(albums.published, true))
        .orderBy(asc(albums.sortOrder)),
    [],
  );
}

export function getAlbum(slug: string): Promise<Album | null> {
  return safe(async () => {
    const [row] = await getDb().select().from(albums).where(eq(albums.slug, slug)).limit(1);
    return row ?? null;
  }, null);
}

export function getAlbumPhotos(albumId: string): Promise<Photo[]> {
  return safe(
    () =>
      getDb()
        .select()
        .from(photos)
        .where(and(eq(photos.albumId, albumId), eq(photos.published, true)))
        .orderBy(asc(photos.sortOrder)),
    [],
  );
}

/* ── music ─────────────────────────────────────────────────── */

export function getPlaylists(): Promise<Playlist[]> {
  return safe(
    () => getDb().select().from(playlists).orderBy(asc(playlists.sortOrder)),
    [],
  );
}

export function getPlaylistTracks(playlistId: string): Promise<Track[]> {
  return safe(
    () =>
      getDb()
        .select({
          id: tracks.id,
          title: tracks.title,
          artist: tracks.artist,
          album: tracks.album,
          audioUrl: tracks.audioUrl,
          coverUrl: tracks.coverUrl,
          durationSec: tracks.durationSec,
          license: tracks.license,
          licenseUrl: tracks.licenseUrl,
          attribution: tracks.attribution,
          sortOrder: tracks.sortOrder,
          published: tracks.published,
          createdAt: tracks.createdAt,
          updatedAt: tracks.updatedAt,
        })
        .from(playlistTracks)
        .innerJoin(tracks, eq(playlistTracks.trackId, tracks.id))
        .where(eq(playlistTracks.playlistId, playlistId))
        .orderBy(asc(playlistTracks.position)),
    [],
  );
}

export async function getPlaylistsWithTracks(): Promise<
  { id: string; name: string; category: string; tracks: Track[] }[]
> {
  const pls = await getPlaylists();
  const withTracks = await Promise.all(
    pls.map(async (p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      tracks: await getPlaylistTracks(p.id),
    })),
  );
  return withTracks.filter((p) => p.tracks.length > 0);
}

export function getTracks(): Promise<Track[]> {
  return safe(
    () =>
      getDb()
        .select()
        .from(tracks)
        .where(eq(tracks.published, true))
        .orderBy(asc(tracks.sortOrder)),
    [],
  );
}

/* ── mutations (public) ────────────────────────────────────── */

export async function createMessage(input: {
  name: string;
  email: string;
  body: string;
}): Promise<boolean> {
  try {
    await getDb().insert(messages).values(input);
    return true;
  } catch (err) {
    console.error("[db] createMessage failed:", (err as Error).message);
    return false;
  }
}
