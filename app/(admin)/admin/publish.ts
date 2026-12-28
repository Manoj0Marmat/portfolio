"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import {
  about,
  contact,
  siteSettings,
  projects,
  posts,
  photos,
  albums,
} from "@/lib/db/schema";
const line = z.string().trim().min(1).max(600);
const slug = z.string().regex(/^[a-z0-9-]{1,90}$/);
const content = { title: line, slug, bodyMd: z.string().min(10).max(20000) };
const profile = z.strictObject({
  about: z.strictObject({
    headline: line,
    bioMd: z.string().max(5000),
    skills: z.array(z.object({ name: line, category: line })),
    experience: z.array(
      z.object({
        company: line,
        role: line,
        start: line,
        end: line.optional(),
        summary: line,
      }),
    ),
  }),
  settings: z.strictObject({
    siteTitle: line,
    tagline: line,
    seoDescription: line,
    formalHeadline: line,
    formalSummary: line,
    metrics: z.array(z.object({ value: line, label: line })).length(3),
    socialLinks: z.array(
      z.object({ platform: line, url: z.url({ protocol: /^https$/ }) }),
    ),
  }),
  contact: z.strictObject({ availability: line, location: line }),
  post: z.strictObject({ ...content, excerpt: line, tags: z.array(line) }),
  project: z.strictObject({
    ...content,
    summary: line,
    techStack: z.array(line),
  }),
  album: z.strictObject({ title: line, slug, description: line }),
  photo: z.strictObject({
    title: line,
    caption: line,
    imageUrl: z.url({ protocol: /^https$/ }),
  }),
});
export async function publishProfile(form: FormData) {
  await requireOwner();
  const file = form.get("profile");
  if (!(file instanceof File) || file.size > 100000 || !form.has("publish"))
    throw Error("Choose a public portfolio file.");
  const data = profile.parse(JSON.parse(await file.text()));
  const db = getDb(),
    now = new Date(),
    albumId = crypto.randomUUID();
  const settings = {
    ...data.settings,
    enterGateEnabled: false,
    updatedAt: now,
  };
  const info = { ...data.about, updatedAt: now };
  const details = { ...data.contact, showForm: true, updatedAt: now };
  await db.batch([
    db
      .insert(siteSettings)
      .values({ id: 1, ...settings })
      .onConflictDoUpdate({ target: siteSettings.id, set: settings }),
    db
      .insert(about)
      .values({ id: 1, ...info })
      .onConflictDoUpdate({ target: about.id, set: info }),
    db
      .insert(contact)
      .values({ id: 1, ...details })
      .onConflictDoUpdate({ target: contact.id, set: details }),
    db
      .insert(projects)
      .values({
        ...data.project,
        status: "published",
        featured: true,
        sortOrder: -1,
      }),
    db
      .insert(posts)
      .values({
        ...data.post,
        status: "published",
        featured: true,
        publishedAt: now,
        readingTime: Math.ceil(data.post.bodyMd.split(/\s+/).length / 210),
      }),
    db.insert(albums).values({ ...data.album, id: albumId, published: true }),
    db.insert(photos).values({ ...data.photo, albumId, published: true }),
  ]);
  revalidatePath("/", "layout");
  redirect("/cv");
}
