/**
 * One-off: add a sample album + 1 photo so /photos renders.
 * Run:  npx tsx --env-file=.env.local lib/db/add-photo.ts
 * Idempotent: album upserts by slug; photo added only if album is empty.
 */
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { albums, photos } from "./schema";

const ALBUM_SLUG = "snapshots";
const IMAGE_URL = "/personal.jpg"; // static asset in /public — works local + prod

async function main() {
  const db = getDb();

  // 1. Ensure the album exists (unique slug).
  await db
    .insert(albums)
    .values({
      slug: ALBUM_SLUG,
      title: "Snapshots",
      description: "A few frames.",
      published: true,
      sortOrder: 0,
    })
    .onConflictDoNothing({ target: albums.slug });

  const [album] = await db
    .select({ id: albums.id })
    .from(albums)
    .where(eq(albums.slug, ALBUM_SLUG))
    .limit(1);

  if (!album) throw new Error("Album insert/lookup failed.");

  // 2. Add the photo only if the album has none yet (keeps it idempotent).
  const existing = await db
    .select({ id: photos.id })
    .from(photos)
    .where(eq(photos.albumId, album.id))
    .limit(1);

  if (existing.length > 0) {
    console.log("Album already has a photo — nothing to do.");
    return;
  }

  await db.insert(photos).values({
    albumId: album.id,
    imageUrl: IMAGE_URL,
    title: "Self portrait",
    published: true,
    sortOrder: 0,
  });

  console.log(`Added 1 photo to album "${ALBUM_SLUG}".`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
