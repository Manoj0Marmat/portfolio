import type { MetadataRoute } from "next";
import { getAlbums, getProjects, getPublishedPosts } from "@/lib/db/queries";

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

  return entries;
}
