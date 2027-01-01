import { opening } from "./opening";
import type { About, Contact, SiteSettings } from "./db/schema";

/** Static brand constants + navigation. */
export const SITE = {
  name: "Manoj Marmat",
  role: "Software Engineer · .NET Core & SQL Server",
  domain: "manojmarmat.dev",
  github: "Manoj0Marmat",
} as const;

/**
 * Code Katta (/learn) is live by URL but unlisted until its C# and SQL cores
 * are done. true adds it to the nav, footer, command palette and sitemap and
 * lets search engines index it.
 */
export const LEARN_PUBLIC = false;

export const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Blogs" },
  ...(LEARN_PUBLIC ? ([{ href: "/learn", label: "Learn" }] as const) : []),
  { href: "/photos", label: "Photography" },
  { href: "/music", label: "Music" },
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
    "Manoj Marmat, software engineer in Nashik, India. .NET applications, SQL Server performance, engineering notes and photography.",
  ogImageUrl: null,
  socialLinks: [
    { platform: "github", url: `https://github.com/${SITE.github}` },
    { platform: "linkedin", url: "https://www.linkedin.com/in/manoj-marmat/" },
  ],
  githubUsername: SITE.github,
  heroPhotoUrl: "/personal.jpg",
  heroMode: "random",
  heroVariantsEnabled: { ascii: true, terminal: true, webgl: true, particle: true },
  heroPinnedVariant: null,
  enterGateEnabled: true,
  ambientPlaylistId: null,
  ambientVolume: 30,
  formalHeadline: SITE.role,
  formalSummary:
    "I build .NET applications and work on SQL Server performance at RIB Software. My recent work includes query tuning, production monitoring and automated index maintenance across 14 servers.",
  resumePdfUrl: null,
  formalFeaturedIds: [],
  metrics: [
    { label: "Production servers", value: "14" },
    { label: "Daily user timeouts", value: "~53% fewer" },
    { label: "Largest tables tuned", value: "1.7B rows" },
  ],
  showMusicInFormal: false,
  flourishes: { ambientTrackId: opening.id, commandPalette: true, githubFeed: true, easterEggs: true },
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export const FALLBACK_ABOUT: About = {
  id: 1,
  headline: "Manoj Marmat",
  bioMd:
    "I’m a software engineer based in Nashik, India. At RIB Software, I work on the .NET and SQL Server side of a multi-tenant application. I like following a request from the browser to the database to see where time goes.\n\nOne investigation led to two fixes. We changed the queries and indexes behind a core API and removed duplicate requests from the UI. Users saw roughly 53% fewer timeouts per day.\n\nI received RIB’s Rising Star Award in February 2026 and led an internal SQL Server workshop in March. Outside work, I take photos and write engineering notes.",
  avatarUrl: null,
  resumeUrl: null,
  skills: [
    { name: "C# / .NET Core", category: "backend" },
    { name: "ASP.NET MVC", category: "backend" },
    { name: "Entity Framework Core", category: "backend" },
    { name: "REST APIs", category: "backend" },
    { name: "SQL Server / T-SQL", category: "database" },
    { name: "Query Store", category: "database" },
    { name: "Execution plans & indexing", category: "database" },
    { name: "Angular / TypeScript", category: "frontend" },
    { name: "Azure", category: "cloud" },
  ],
  experience: [
    {
      company: "RIB Software",
      role: "Software Engineer", start: "Jul 2025",
      summary: "Joined Winjit and moved to RIB in January 2026. Built a resumable index maintenance job for overnight windows, a read-only database diagnostics tool and a monitoring dashboard. Tuned queries on tables with up to 1.7 billion rows.",
    },
    {
      company: "Senwell Group Private Limited", role: "Software Developer",
      start: "Oct 2024", end: "Jan 2025",
      summary: "Built .NET Core and ASP.NET MVC modules, added tests and tuned SQL queries for reports.",
    },
    {
      company: "Golden Digitech Pvt. Ltd.", role: ".NET Developer",
      start: "Jun 2023", end: "Aug 2024",
      summary: "Developed C# web applications and REST APIs. Reduced query response times by up to 30% through SQL and schema changes.",
    },
    {
      company: "SpidoSoft Technologies Pvt. Ltd.", role: "Software Developer",
      start: "Dec 2021", end: "Mar 2023",
      summary: "Built ASP.NET Core APIs with JWT authentication, automated data integrity logging and tuned database indexes.",
    },
  ],
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export const FALLBACK_CONTACT: Contact = {
  id: 1,
  email: null,
  location: "Nashik, India",
  availability: "Get in touch about engineering roles or projects.",
  showForm: true,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};
