/**
 * One-off helper: point the hero at an image.
 *   tsx --env-file=.env.local lib/db/set-hero.ts /personal.jpg
 */
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { siteSettings } from "./schema";

async function main() {
  const url = process.argv[2] ?? "/personal.jpg";
  await getDb()
    .update(siteSettings)
    .set({ heroPhotoUrl: url, updatedAt: new Date() })
    .where(eq(siteSettings.id, 1));
  console.log(`Hero photo set to: ${url}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
