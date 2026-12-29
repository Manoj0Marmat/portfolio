import { isOwner } from "@/lib/auth-helpers";
import { getDb } from "@/lib/db";
import { sql } from "drizzle-orm";
import { saveSchema } from "@/app/(admin)/admin/studio/model";

function reply(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
function error(status: number, message: string) {
  return reply({ error: message }, status);
}
const offline = () =>
  error(
    503,
    "Private storage is unavailable. Check the database configuration or try again.",
  );
export async function GET() {
  if (!(await isOwner())) return error(403, "Please sign in as owner.");
  try {
    const db = getDb();
    const table = await db.execute(
      sql`select to_regclass('public.owner_studio') as name`,
    );
    if (!table.rows[0]?.name) return reply({ revision: 0 });
    const data =
      await db.execute(sql`select revision,library,state from public.owner_studio
      where owner_id=${process.env.OWNER_GITHUB_ID}`);
    return reply(data.rows[0] ?? { revision: 0 });
  } catch {
    return offline();
  }
}
export async function PUT(req: Request) {
  if (!(await isOwner())) return error(403, "Please sign in as owner.");
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("x-studio") !== "1" ||
    req.headers.get("content-type") !== "application/json"
  )
    return error(403, "Invalid request origin.");
  const raw = await req.text();
  if (Buffer.byteLength(raw) > 3500000)
    return error(
      413,
      "Save exceeds 3.5 MB. Download a backup and shorten notes.",
    );
  let input;
  try {
    const body = JSON.parse(raw);
    // An older, still-open tab does not understand code drafts. Never let it
    // replace them with schema defaults after fetching a newer revision.
    if (
      body?.revision > 0 &&
      (!body.state?.drafts || !body.state?.mockAnswers)
    ) {
      return error(
        409,
        "Studio updated. Export pending changes and reload this tab.",
      );
    }
    input = saveSchema.parse(body);
  } catch {
    return error(400, "Invalid studio data.");
  }
  const { revision, library, state } = input;
  const owner = process.env.OWNER_GITHUB_ID;
  try {
    const db = getDb();
    if (revision === 0) {
      if (!library) return error(400, "Select a complete study pack.");
      // This app does not run migrations on deployment. Only the first authorized import provisions the table.
      await db.execute(sql`create table if not exists public.owner_studio (
        owner_id text primary key, revision integer not null default 1,
        library jsonb not null, state jsonb not null
      )`);
    }
    const result =
      revision === 0
        ? await db.execute(sql`insert into public.owner_studio (owner_id,library,state)
          values (${owner},${JSON.stringify(library)}::jsonb,${JSON.stringify(state)}::jsonb)
          on conflict do nothing returning revision`)
        : await db.execute(sql`update public.owner_studio set state=${JSON.stringify(state)}::jsonb,
          revision=revision+1 where owner_id=${owner} and revision=${revision}
          and (${!!state.quest} or not (state ? 'quest')) returning revision`);
    return result.rows.length
      ? reply(result.rows[0])
      : error(
          409,
          "Another device saved changes. Export this copy before reloading.",
        );
  } catch {
    return offline();
  }
}
