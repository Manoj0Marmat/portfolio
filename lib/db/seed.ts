/**
 * Seed script — run with:  npm run db:seed
 * Loads env via `tsx --env-file=.env.local` (see package.json).
 * Idempotent: singletons upsert id=1; the sample project upserts by slug.
 */
import { getDb } from "./index";
import { about, contact, projects, siteSettings } from "./schema";

const db = getDb();

async function main() {
  console.log("Seeding…");

  await db
    .insert(siteSettings)
    .values({
      id: 1,
      siteTitle: "Manoj Marmat",
      tagline: "Software & database-performance engineer",
      seoDescription:
        "Portfolio, writing, photography, and a few good tracks — by Manoj Marmat.",
      githubUsername: "Manoj0Marmat",
      formalHeadline: "Software & Database Performance Engineer",
      formalSummary:
        "SQL Server performance engineer building deep expertise in query optimization and cloud. I make slow things fast and explain how.",
      metrics: [
        { label: "Compile time", value: "230ms → 13ms" },
        { label: "Production servers tuned", value: "14" },
        { label: "Largest table", value: "1B+ rows" },
      ],
    })
    .onConflictDoNothing({ target: siteSettings.id });

  await db
    .insert(about)
    .values({
      id: 1,
      headline: "I make slow queries fast — and teach the how.",
      bioMd:
        "SQL Server performance engineer. Strong fundamentals, actively building deep performance + cloud expertise. I care about *how to find* answers, not just the answer.",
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
    })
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
