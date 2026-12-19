"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { bool, commas, lines, num, reqStr, str } from "@/lib/form";

function parse(fd: FormData) {
  return {
    slug: reqStr(fd, "slug"),
    title: reqStr(fd, "title"),
    summary: str(fd, "summary"),
    bodyMd: str(fd, "bodyMd"),
    coverUrl: str(fd, "coverUrl"),
    gallery: lines(fd, "gallery"),
    techStack: commas(fd, "techStack"),
    repoUrl: str(fd, "repoUrl"),
    liveUrl: str(fd, "liveUrl"),
    featured: bool(fd, "featured"),
    status: reqStr(fd, "status") || "published",
    sortOrder: num(fd, "sortOrder"),
  };
}

function revalidate(slug?: string) {
  revalidatePath("/");
  revalidatePath("/work");
  if (slug) revalidatePath(`/work/${slug}`);
  revalidatePath("/admin/projects");
}

export async function createProject(fd: FormData) {
  await requireOwner();
  const data = parse(fd);
  if (!data.slug || !data.title) throw new Error("Slug and title are required.");
  await getDb().insert(projects).values(data);
  revalidate(data.slug);
  redirect("/admin/projects");
}

export async function updateProject(id: string, fd: FormData) {
  await requireOwner();
  const data = parse(fd);
  if (!data.slug || !data.title) throw new Error("Slug and title are required.");
  await getDb()
    .update(projects)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(projects.id, id));
  revalidate(data.slug);
  redirect("/admin/projects");
}

export async function deleteProject(id: string) {
  await requireOwner();
  await getDb().delete(projects).where(eq(projects.id, id));
  revalidate();
  redirect("/admin/projects");
}
