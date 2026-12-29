import { Connection } from "tedious";
import { z } from "zod";
import { isOwner } from "@/lib/auth-helpers";
import { azureConfig, verifyFree } from "@/lib/azureFree";
import { query, QueryError } from "@/lib/sqlQuery";

export const runtime = "nodejs";
export const maxDuration = 60;
const payload = z
  .object({
    code: z.string().trim().min(1).max(16000),
    setups: z.array(z.string().max(8000)).min(1).max(6),
  })
  .strict();
function reply(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function POST(req: Request) {
  if (!(await isOwner()))
    return reply({ error: "Owner sign-in required." }, 403);
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("x-studio") !== "1" ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({ error: "Invalid origin." }, 403);
  const body = payload.safeParse(await req.json().catch(() => null));
  if (!body.success) return reply({ error: "Invalid SQL request." }, 400);
  const config = azureConfig();
  const unavailable = () =>
    reply(
      {
        error:
          "Free Azure SQL is unavailable or its AutoPause setting could not be verified. Select SQLite to continue locally.",
      },
      503,
    );
  if (!config) return unavailable();
  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(48000)]);
  let db: Connection | undefined;
  const close = () => db?.close();
  try {
    if (!(await verifyFree(config, signal))) return unavailable();
    signal.throwIfAborted();
    const conn = new Connection({
      server: config.server,
      authentication: {
        type: "default",
        options: { userName: "studio_runner", password: config.password },
      },
      options: {
        database: config.database,
        encrypt: true,
        trustServerCertificate: false,
        connectTimeout: 18000,
        requestTimeout: 5000,
        cancelTimeout: 1500,
        useUTC: true,
        appName: "InterviewStudio",
      },
    });
    db = conn;
    signal.addEventListener("abort", close, { once: true });
    await new Promise<void>((resolve, reject) => {
      conn.on("error", reject);
      conn.connect((err) => (err ? reject(err) : resolve()));
    });
    const budget = { bytes: 128000 };
    const guard = await query(
      conn,
      "SELECT CASE WHEN DB_NAME() = 'studio-practice' AND USER_NAME() = 'studio_runner' AND IS_MEMBER('db_owner') = 0 AND HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'CREATE TABLE') = 0 AND HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', 'CONTROL') = 0 THEN 1 ELSE 0 END",
      budget,
    );
    if (guard[0]?.rows[0]?.[0] !== 1) return unavailable();
    const results = [];
    for (const setup of body.data.setups) {
      signal.throwIfAborted();
      results.push(
        await query(
          conn,
          "SET NOCOUNT ON; SET LOCK_TIMEOUT 2000; SET XACT_ABORT ON; SET TEXTSIZE 32768;\n" +
            setup +
            "\n" +
            body.data.code,
          budget,
        ),
      );
    }
    return reply({ results });
  } catch (e) {
    if (e instanceof QueryError && !signal.aborted)
      return reply({ error: e.message }, 422);
    return unavailable();
  } finally {
    signal.removeEventListener("abort", close);
    close();
  }
}
