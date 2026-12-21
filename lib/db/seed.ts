/**
 * Seed script — run with:  npm run db:seed
 * Loads env via `tsx --env-file=.env.local` (see package.json).
 * Idempotent: singletons upsert id=1; the sample project upserts by slug.
 */
import { FALLBACK_ABOUT, FALLBACK_SETTINGS } from "../site";
import { getDb } from "./index";
import { about, contact, projects, siteSettings } from "./schema";

const db = getDb();

async function main() {
  console.log("Seeding…");

  await db
    .insert(siteSettings)
    .values(FALLBACK_SETTINGS)
    .onConflictDoNothing({ target: siteSettings.id });

  await db
    .insert(about)
    .values(FALLBACK_ABOUT)
    .onConflictDoNothing({ target: about.id });

  await db
    .insert(contact)
    .values({ id: 1, availability: "Open to interesting problems." })
    .onConflictDoNothing({ target: contact.id });

  await db
    .insert(projects)
    .values({
      slug: "learn-cloud",
      title: "learn-cloud",
      summary:
        "A guided, phase-by-phase journey building Azure breadth around a SQL Server performance spike.",
      bodyMd:
        "A teaching monorepo: one mini-project per phase, each a demoable artifact. Blob/Queue/Table, Key Vault + Managed Identity, Service Bus, Azure Functions, Azure SQL, capstone.",
      techStack: ["Azure", ".NET 8", "C#", "Docker", "SQL"],
      repoUrl: "https://github.com/Manoj0Marmat/learn-cloud",
      featured: true,
      status: "published",
      sortOrder: 0,
    })
    .onConflictDoNothing({ target: projects.slug });

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
