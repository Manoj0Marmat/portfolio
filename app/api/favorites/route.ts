import { and, eq } from "drizzle-orm";
import { requireOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { favorites } from "@/lib/db/schema";

/** Owner-only cross-device favorites sync. Non-owners get 401 (ignored client-side). */
export async function POST(req: Request): Promise<Response> {
  try {
    await requireOwner();
    const { trackId, favorite } = (await req.json()) as {
      trackId?: string;
      favorite?: boolean;
    };
    if (typeof trackId !== "string") {
      return Response.json({ error: "bad request" }, { status: 400 });
    }
    const userId = process.env.OWNER_GITHUB_ID ?? "owner";
    const db = getDb();
    if (favorite) {
      await db.insert(favorites).values({ userId, trackId }).onConflictDoNothing();
    } else {
      await db
        .delete(favorites)
        .where(and(eq(favorites.userId, userId), eq(favorites.trackId, trackId)));
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
}
