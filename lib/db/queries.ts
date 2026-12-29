import { opening, withOpening } from "@/lib/opening";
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
    if (!row) return FALLBACK_SETTINGS;
    if (row.flourishes.ambientTrackId === "opening-1")
      row.flourishes.ambientTrackId = opening.id;
    // Older records predate track selection. Preserve an explicit playlist.
    if (row.flourishes.ambientTrackId === undefined && !row.ambientPlaylistId) {
      // The legacy flag controlled a welcome screen, not automatic playback.
      // Keep the saved autoplay preference.
      row.flourishes = { ...row.flourishes, ambientTrackId: opening.id };
      if (row.ambientVolume === 25) row.ambientVolume = 30;
    }
    return row;
  }, FALLBACK_SETTINGS);
}

export function getAbout(): Promise<About> {
  return safe(async () => {
    const [row] = await getDb().select().from(about).limit(1);
    if (!row) return FALLBACK_ABOUT;
    return row;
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
        .where(
          and(eq(projects.status, "published"), eq(projects.featured, true)),
        )
        .orderBy(asc(projects.sortOrder)),
    [],
  );
}

export function getProjectsByIds(ids: string[]): Promise<Project[]> {
  if (ids.length === 0) return Promise.resolve([]);
  return safe(
    () =>
      getDb()
        .select()
        .from(projects)
        .where(
          and(inArray(projects.id, ids), eq(projects.status, "published")),
        ),
    [],
  );
}

export function getProject(slug: string): Promise<Project | null> {
  return safe(async () => {
    const [row] = await getDb()
      .select()
      .from(projects)
      .where(and(eq(projects.slug, slug), eq(projects.status, "published")))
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
    const [row] = await getDb()
      .select()
      .from(posts)
      .where(and(eq(posts.slug, slug), eq(posts.status, "published")))
      .limit(1);
    return row ?? null;
  }, null);
}

/* ── photography ───────────────────────────────────────────── */

export function getPhotoJournal() {
  return safe(async () => {
    const rows = await getDb()
      .select({
        album: { id: albums.id, slug: albums.slug, title: albums.title, cover: albums.coverPhotoId },
        item: { id: photos.id, title: photos.title, caption: photos.caption, imageUrl: photos.imageUrl, thumbUrl: photos.thumbUrl },
      })
      .from(albums)
      .innerJoin(photos, eq(photos.albumId, albums.id))
      .where(and(eq(albums.published, true), eq(photos.published, true)))
      .orderBy(asc(albums.sortOrder), asc(albums.id), asc(photos.sortOrder), asc(photos.id));
    type Row = (typeof rows)[number];
    const groups = new Map<string, Row["album"] & { items: Row["item"][] }>();
    for (const { album, item } of rows) {
      const group = groups.get(album.id) ?? { ...album, items: [] as Row["item"][] };
      if (item.id === album.cover) group.items.unshift(item);
      else group.items.push(item);
      groups.set(album.id, group);
    }
    return Array.from(groups.values());
  }, []);
}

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
    const [row] = await getDb()
      .select()
      .from(albums)
      .where(and(eq(albums.slug, slug), eq(albums.published, true)))
      .limit(1);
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
  const [pls, published] = await Promise.all([getPlaylists(), getTracks()]);
  const withTracks = await Promise.all(
    pls.map(async (p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      tracks: (await getPlaylistTracks(p.id)).filter((t) => t.published),
    })),
  );
  if (published.length) {
    withTracks.push({
      id: "library",
      name: "All tracks",
      category: "Library",
      tracks: published,
    });
  }
  return withTracks.filter((p) => p.tracks.length > 0);
}

export async function getTracks(): Promise<Track[]> {
  const published = await safe(
    () =>
      getDb()
        .select()
        .from(tracks)

        .orderBy(asc(tracks.sortOrder)),
    [],
  );
  return withOpening(published).filter((t) => t.published);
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
