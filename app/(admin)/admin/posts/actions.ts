"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { getPostById } from "@/lib/db/admin";
import { posts } from "@/lib/db/schema";
import { bool, commas, num, reqStr, str } from "@/lib/form";

function readingTime(md: string | null): number | null {
  if (!md) return null;
  const words = md.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function parse(fd: FormData) {
  const bodyMd = str(fd, "bodyMd");
  return {
    slug: reqStr(fd, "slug"),
    title: reqStr(fd, "title"),
    excerpt: str(fd, "excerpt"),
    bodyMd,
    coverUrl: str(fd, "coverUrl"),
    tags: commas(fd, "tags"),
    status: reqStr(fd, "status") || "draft",
    featured: bool(fd, "featured"),
    sortOrder: num(fd, "sortOrder"),
    readingTime: readingTime(bodyMd),
  };
}

function revalidate(slug?: string) {
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/admin/posts");
}

export async function createPost(fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.slug || !d.title) throw new Error("Slug and title are required.");
  const publishedAt = d.status === "published" ? new Date() : null;
  await getDb().insert(posts).values({ ...d, publishedAt });
  revalidate(d.slug);
  redirect("/admin/posts");
}

export async function updatePost(id: string, fd: FormData) {
  await requireOwner();
  const d = parse(fd);
  if (!d.slug || !d.title) throw new Error("Slug and title are required.");
  const existing = await getPostById(id);
  let publishedAt = existing?.publishedAt ?? null;
  if (d.status === "published" && !publishedAt) publishedAt = new Date();
  await getDb()
    .update(posts)
    .set({ ...d, publishedAt, updatedAt: new Date() })
    .where(eq(posts.id, id));
  revalidate(d.slug);
  redirect("/admin/posts");
}

export async function deletePost(id: string) {
  await requireOwner();
  await getDb().delete(posts).where(eq(posts.id, id));
  revalidate();
  redirect("/admin/posts");
}
