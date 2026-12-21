"use server";

import { isEffect } from "@/lib/photoEffects";
import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import {
  contact,
  siteSettings,
  type Metric,
  type SocialLink,
} from "@/lib/db/schema";
import { bool, jsonOr, num, reqStr, str } from "@/lib/form";

export async function saveSettings(fd: FormData) {
  await requireOwner();
  const effect = str(fd, "photoEffect");
  const fixed = isEffect(effect) || effect === "original";
  const values = {
    id: 1 as const,
    siteTitle: reqStr(fd, "siteTitle") || "Manoj Marmat",
    tagline: str(fd, "tagline"),
    accentColor: reqStr(fd, "accentColor") || "#6366f1",
    seoDescription: str(fd, "seoDescription"),
    ogImageUrl: str(fd, "ogImageUrl"),
    githubUsername: str(fd, "githubUsername"),
    socialLinks: jsonOr<SocialLink[]>(fd, "socialLinks", []),
    heroPhotoUrl: str(fd, "heroPhotoUrl"),
    heroMode: fixed ? "pinned" : "random",
    heroPinnedVariant: fixed ? effect : null,
    heroVariantsEnabled: {
      ascii: bool(fd, "v_ascii"),
      terminal: bool(fd, "v_terminal"),
      webgl: bool(fd, "v_webgl"),
      particle: bool(fd, "v_particle"),
    },
    enterGateEnabled: bool(fd, "enterGateEnabled"),
    ambientPlaylistId: str(fd, "ambientPlaylistId"),
    ambientVolume: num(fd, "ambientVolume", 25),
    formalHeadline: str(fd, "formalHeadline"),
    formalSummary: str(fd, "formalSummary"),
    resumePdfUrl: str(fd, "resumePdfUrl"),
    metrics: jsonOr<Metric[]>(fd, "metrics", []),
    showMusicInFormal: bool(fd, "showMusicInFormal"),
    flourishes: {
      commandPalette: bool(fd, "f_palette"),
      githubFeed: bool(fd, "f_github"),
      easterEggs: bool(fd, "f_easter"),
    },
    updatedAt: new Date(),
  };
  await getDb()
    .insert(siteSettings)
    .values(values)
    .onConflictDoUpdate({ target: siteSettings.id, set: values });

  revalidatePath("/", "layout");
}

export async function saveContact(fd: FormData) {
  await requireOwner();
  const values = {
    id: 1 as const,
    email: str(fd, "email"),
    location: str(fd, "location"),
    availability: str(fd, "availability"),
    showForm: bool(fd, "showForm"),
    updatedAt: new Date(),
  };
  await getDb()
    .insert(contact)
    .values(values)
    .onConflictDoUpdate({ target: contact.id, set: values });

  revalidatePath("/contact");
  revalidatePath("/admin/settings");
}
