import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type DB = NeonHttpDatabase<typeof schema>;

let _db: DB | null = null;

/** True when a database connection string is configured. */
export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Lazily create the Drizzle client. Throws only when actually used without a
 * DATABASE_URL — so the app builds/runs with graceful fallbacks before Neon is
 * wired (see lib/db/queries.ts, which catches and returns defaults).
 */
export function getDb(): DB {
  if (_db) return _db;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set (see .env.example).");
  }
  // neon-http: serverless HTTP queries, no TCP pool to exhaust on Vercel.
  _db = drizzle(neon(connectionString), { schema });
  return _db;
}

export { schema };
