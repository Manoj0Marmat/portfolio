import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/* ── shared column helpers ─────────────────────────────────── */
export const ownerStudio = pgTable("owner_studio", {
  ownerId: text("owner_id").primaryKey(),
  revision: integer("revision").default(1).notNull(),
  library: jsonb("library").notNull(),
  state: jsonb("state").notNull(),
});

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
};

/* ── shared JSON shapes ────────────────────────────────────── */
export type SocialLink = { platform: string; url: string };
export type Skill = { name: string; category?: string; level?: number };
export type Experience = {
  company: string;
  role: string;
  start: string;
  end?: string;
  summary?: string;
};
export type Metric = { label: string; value: string };
export type HeroVariants = {
  ascii: boolean;
  terminal: boolean;
  webgl: boolean;
  particle: boolean;
};
export type Flourishes = {
  weatherMusic?: boolean;
  ambientTrackId?: string | null;
  commandPalette: boolean;
  githubFeed: boolean;
  easterEggs: boolean;
};

/* ── single-row config tables (CHECK id = 1) ───────────────── */

export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey().default(1),
    siteTitle: text("site_title").notNull().default("Manoj Marmat"),
    tagline: text("tagline"),
    accentColor: text("accent_color").notNull().default("#6366f1"),
    seoDescription: text("seo_description"),
    ogImageUrl: text("og_image_url"),
    socialLinks: jsonb("social_links")
      .$type<SocialLink[]>()
      .notNull()
      .default([]),
    githubUsername: text("github_username"),

    // hero variant engine
    heroPhotoUrl: text("hero_photo_url"),
    heroMode: text("hero_mode").notNull().default("random"), // 'random' | 'pinned'
    heroVariantsEnabled: jsonb("hero_variants_enabled")
      .$type<HeroVariants>()
      .notNull()
      .default({ ascii: true, terminal: true, webgl: true, particle: true }),
    heroPinnedVariant: text("hero_pinned_variant"), // 'ascii'|'terminal'|'webgl'|'particle'

    // ambient music on entry (creative mode only)
    enterGateEnabled: boolean("enter_gate_enabled").notNull().default(true),
    ambientPlaylistId: uuid("ambient_playlist_id"),
    ambientVolume: integer("ambient_volume").notNull().default(30), // 0-100

    // formal (/cv) config
    formalHeadline: text("formal_headline"),
    formalSummary: text("formal_summary"),
    resumePdfUrl: text("resume_pdf_url"),
    formalFeaturedIds: jsonb("formal_featured_ids")
      .$type<string[]>()
      .notNull()
      .default([]),
    metrics: jsonb("metrics").$type<Metric[]>().notNull().default([]),
    showMusicInFormal: boolean("show_music_in_formal").notNull().default(false),

    // signature flourishes
    flourishes: jsonb("flourishes")
      .$type<Flourishes>()
      .notNull()
      .default({ commandPalette: true, githubFeed: true, easterEggs: true }),

    ...timestamps,
  },
  (t) => [check("site_settings_singleton", sql`${t.id} = 1`)],
);

export const about = pgTable(
  "about",
  {
    id: integer("id").primaryKey().default(1),
    headline: text("headline"),
    bioMd: text("bio_md"),
    avatarUrl: text("avatar_url"),
    resumeUrl: text("resume_url"),
    skills: jsonb("skills").$type<Skill[]>().notNull().default([]),
    experience: jsonb("experience").$type<Experience[]>().notNull().default([]),
    ...timestamps,
  },
  (t) => [check("about_singleton", sql`${t.id} = 1`)],
);

export const contact = pgTable(
  "contact",
  {
    id: integer("id").primaryKey().default(1),
    email: text("email"),
    location: text("location"),
    availability: text("availability"),
    showForm: boolean("show_form").notNull().default(true),
    ...timestamps,
  },
  (t) => [check("contact_singleton", sql`${t.id} = 1`)],
);

/* ── projects ──────────────────────────────────────────────── */

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary"),
    bodyMd: text("body_md"),
    coverUrl: text("cover_url"), // null -> GenerativeCover fallback
    gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
    techStack: text("tech_stack")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    repoUrl: text("repo_url"),
    liveUrl: text("live_url"),
    featured: boolean("featured").notNull().default(false),
    status: text("status").notNull().default("published"), // 'draft' | 'published'
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("projects_status_sort_idx").on(t.status, t.sortOrder),
    index("projects_featured_idx")
      .on(t.featured)
      .where(sql`${t.featured}`),
  ],
);

/* ── blog posts ────────────────────────────────────────────── */

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt"),
    bodyMd: text("body_md"),
    coverUrl: text("cover_url"), // null -> GenerativeCover fallback
    tags: text("tags")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    status: text("status").notNull().default("draft"), // 'draft' | 'published'
    publishedAt: timestamp("published_at", { withTimezone: true }),
    readingTime: integer("reading_time"),
    featured: boolean("featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("posts_status_published_idx").on(t.status, t.publishedAt)],
);

/* ── contact inbox ─────────────────────────────────────────── */

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name"),
    email: text("email"),
    body: text("body"),
    read: boolean("read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("messages_read_created_idx").on(t.read, t.createdAt)],
);

/* ── photography ───────────────────────────────────────────── */

export const albums = pgTable("albums", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  coverPhotoId: uuid("cover_photo_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export type Exif = {
  camera?: string;
  lens?: string;
  iso?: number;
  aperture?: string;
  shutter?: string;
  focalLength?: string;
};

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    albumId: uuid("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    title: text("title"),
    caption: text("caption"),
    imageUrl: text("image_url").notNull(),
    thumbUrl: text("thumb_url"),
    width: integer("width"),
    height: integer("height"),
    takenAt: timestamp("taken_at", { withTimezone: true }),
    exif: jsonb("exif").$type<Exif>(),
    sortOrder: integer("sort_order").notNull().default(0),
    published: boolean("published").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("photos_album_sort_idx").on(t.albumId, t.sortOrder)],
);

/* ── music ─────────────────────────────────────────────────── */

export const tracks = pgTable("tracks", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  artist: text("artist"),
  album: text("album"),
  audioUrl: text("audio_url").notNull(), // R2 object URL
  coverUrl: text("cover_url"),
  durationSec: integer("duration_sec"),
  // Required for a public site — only host owned / CC / licensed audio.
  license: text("license").notNull(),
  licenseUrl: text("license_url"),
  attribution: text("attribution"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export const playlists = pgTable("playlists", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  category: text("category").notNull().default("favorites"), // focus|investigation|favorites|chill|…
  isDefault: boolean("is_default").notNull().default(false),
  defaultVolume: integer("default_volume").notNull().default(60),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const playlistTracks = pgTable(
  "playlist_tracks",
  {
    playlistId: uuid("playlist_id")
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),
    trackId: uuid("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.playlistId, t.trackId] }),
    index("playlist_tracks_order_idx").on(t.playlistId, t.position),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id").notNull(), // owner's GitHub id (single owner, keyed anyway)
    trackId: uuid("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.trackId] })],
);

/* ── inferred types ────────────────────────────────────────── */
export type Project = typeof projects.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Album = typeof albums.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type Track = typeof tracks.$inferSelect;
export type Playlist = typeof playlists.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type About = typeof about.$inferSelect;
export type Contact = typeof contact.$inferSelect;
export type Message = typeof messages.$inferSelect;
