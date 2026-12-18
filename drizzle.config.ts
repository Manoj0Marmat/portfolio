import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

// Migrations use the UNPOOLED connection (direct, not the serverless pooler).
// `generate` doesn't connect, so a placeholder is fine until a real URL is set;
// `migrate`/`push` will need the real DATABASE_URL_UNPOOLED in .env.local.
const url =
  process.env.DATABASE_URL_UNPOOLED ??
  process.env.DATABASE_URL ??
  "postgres://placeholder/placeholder";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
