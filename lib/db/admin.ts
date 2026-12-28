import { opening, withOpening } from "../opening";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "./index";
import {
  albums,
  photos,
  playlists,
  posts,
  projects,
  tracks,
  type Album,
  type Photo,
  type Playlist,
  type Post,
  type Project,
  type Track,
} from "./schema";

/** Admin reads — include drafts. Return [] / null if the DB isn't configured. */

export async function getAllProjects(): Promise<Project[]> {
  try {
    return await getDb()
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), desc(projects.createdAt));
  } catch {
    return [];
  }
}

export async function getProjectById(id: string): Promise<Project | null> {
  try {
    const [row] = await getDb()
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getAllPosts(): Promise<Post[]> {
  try {
    return await getDb().select().from(posts).orderBy(desc(posts.createdAt));
  } catch {
    return [];
  }
}

export async function getPostById(id: string): Promise<Post | null> {
  try {
    const [row] = await getDb()
      .select()
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getAllAlbums(): Promise<Album[]> {
  try {
    return await getDb().select().from(albums).orderBy(asc(albums.sortOrder));
  } catch {
    return [];
  }
}

export async function getAlbumById(id: string): Promise<Album | null> {
  try {
    const [row] = await getDb()
      .select()
      .from(albums)
      .where(eq(albums.id, id))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function getPhotosByAlbum(albumId: string): Promise<Photo[]> {
  try {
    return await getDb()
      .select()
      .from(photos)
      .where(eq(photos.albumId, albumId))
      .orderBy(asc(photos.sortOrder));
  } catch {
    return [];
  }
}

export async function getAllTracks(): Promise<Track[]> {
  try {
    return withOpening(
      await getDb().select().from(tracks).orderBy(asc(tracks.sortOrder)),
    );
  } catch {
    return [];
  }
}

export async function getTrackById(id: string): Promise<Track | null> {
  try {
    const [row] = await getDb()
      .select()
      .from(tracks)
      .where(eq(tracks.id, id))
      .limit(1);
    return row ?? (id === opening.id ? opening : null);
  } catch {
    return null;
  }
}

export async function getAllPlaylists(): Promise<Playlist[]> {
  try {
    return await getDb()
      .select()
      .from(playlists)
      .orderBy(asc(playlists.sortOrder));
  } catch {
    return [];
  }
}

export async function getPlaylistById(id: string): Promise<Playlist | null> {
  try {
    const [row] = await getDb()
      .select()
      .from(playlists)
      .where(eq(playlists.id, id))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}
