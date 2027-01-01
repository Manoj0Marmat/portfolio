import type { MetadataRoute } from "next";
import { getAlbums, getProjects, getPublishedPosts } from "@/lib/db/queries";
import { CATALOG } from "@/lib/learn/catalog";
import { LEARN_PUBLIC } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://manojmarmat.dev";
  const [projects, posts, albums] = await Promise.all([
    getProjects(),
    getPublishedPosts(),
    getAlbums(),
  ]);

  const staticPaths = ["", "/work", "/blog", "/photos", "/music", "/about", "/contact", "/cv"];
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));

  for (const p of projects) entries.push({ url: `${base}/work/${p.slug}`, lastModified: p.updatedAt });
  for (const p of posts) entries.push({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt });
  for (const a of albums) entries.push({ url: `${base}/photos/${a.slug}`, lastModified: a.updatedAt });

  if (LEARN_PUBLIC) {
    const learn = ["/learn", "/learn/csharp", "/learn/sql", "/learn/drills", "/learn/signals", "/learn/history", "/learn/glossary"];
    for (const p of learn) entries.push({ url: `${base}${p}`, lastModified: new Date() });
    for (const t of CATALOG.filter((c) => c.ready))
      entries.push({ url: `${base}/learn/${t.track}/${t.slug}`, lastModified: new Date() });
  }

  return entries;
}
