import type { About, Contact, SiteSettings } from "./db/schema";

/** Static brand constants + navigation. */
export const SITE = {
  name: "Manoj Marmat",
  role: "Software & Database Performance Engineer",
  domain: "manojmarmat.dev",
  github: "Manoj0Marmat",
} as const;

export const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Writing" },
  { href: "/photos", label: "Photos" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * Fallback content used when the DB is unconfigured or empty, so every page
 * renders something intentional. Real data from Neon overrides these.
 */
export const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  siteTitle: SITE.name,
  tagline: SITE.role,
  accentColor: "#6366f1",
  seoDescription:
    "Portfolio, writing, photography, and a few good tracks — by Manoj Marmat.",
  ogImageUrl: null,
  socialLinks: [
    { platform: "github", url: `https://github.com/${SITE.github}` },
    { platform: "linkedin", url: "https://www.linkedin.com/" },
  ],
  githubUsername: SITE.github,
  heroPhotoUrl: "/personal.jpg",
  heroMode: "random",
  heroVariantsEnabled: { ascii: true, terminal: true, webgl: true, particle: true },
  heroPinnedVariant: null,
  enterGateEnabled: true,
  ambientPlaylistId: null,
  ambientVolume: 25,
  formalHeadline: "Software & Database Performance Engineer",
  formalSummary:
    "SQL Server performance engineer building deep expertise in query optimization and cloud. I make slow things fast — and explain how.",
  resumePdfUrl: null,
  formalFeaturedIds: [],
  metrics: [
    { label: "Compile time", value: "230ms → 13ms" },
    { label: "Servers tuned", value: "14 production" },
    { label: "Largest table", value: "1B+ rows" },
  ],
  showMusicInFormal: false,
  flourishes: { commandPalette: true, githubFeed: true, easterEggs: true },
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export const FALLBACK_ABOUT: About = {
  id: 1,
  headline: "I make slow queries fast — and teach the how.",
  bioMd:
    "SQL Server performance engineer. Strong fundamentals, actively building deep performance + cloud expertise. I care about *how to find* answers, not just the answer.",
  avatarUrl: null,
  resumeUrl: null,
  skills: [
    { name: "SQL Server", category: "database", level: 5 },
    { name: "Query optimization", category: "database", level: 5 },
    { name: "C# / .NET", category: "backend", level: 4 },
    { name: "Azure", category: "cloud", level: 3 },
  ],
  experience: [
    {
      company: "RIB Software",
      role: "Performance Engineer",
      start: "2022",
      summary:
        "Multi-tenant spec management app — 14 production servers, billion-row tables.",
    },
  ],
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export const FALLBACK_CONTACT: Contact = {
  id: 1,
  email: null,
  location: null,
  availability: "Open to interesting problems.",
  showForm: true,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};
