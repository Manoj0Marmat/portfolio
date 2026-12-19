"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { about, type Experience, type Skill } from "@/lib/db/schema";
import { jsonOr, str } from "@/lib/form";

export async function saveAbout(fd: FormData) {
  await requireOwner();
  const values = {
    id: 1 as const,
    headline: str(fd, "headline"),
    bioMd: str(fd, "bioMd"),
    avatarUrl: str(fd, "avatarUrl"),
    resumeUrl: str(fd, "resumeUrl"),
    skills: jsonOr<Skill[]>(fd, "skills", []),
    experience: jsonOr<Experience[]>(fd, "experience", []),
    updatedAt: new Date(),
  };
  await getDb()
    .insert(about)
    .values(values)
    .onConflictDoUpdate({ target: about.id, set: values });

  revalidatePath("/about");
  revalidatePath("/cv");
  revalidatePath("/admin/about");
}
