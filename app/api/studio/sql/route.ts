import { Connection, Request as SqlRequest } from "tedious";
import { z } from "zod";
import { isOwner } from "@/lib/auth-helpers";
import { azureConfig, verifyFree } from "@/lib/azureFree";
import type { SqlSet } from "@/app/(admin)/admin/studio/sqlServer";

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
class QueryError extends Error {}
function query(
  connection: Connection,
  sql: string,
  remaining: { bytes: number },
) {
  return new Promise<SqlSet[]>((resolve, reject) => {
    const sets: SqlSet[] = [];
    let limit = false;
    const request = new SqlRequest(sql, (err) => {
      if (limit)
        return reject(
          new QueryError("Result limit reached. Use TOP and fewer columns."),
        );
      if (err) return reject(new QueryError(err.message.slice(0, 800)));
      resolve(sets);
    });
    function exceeded() {
      if (!limit) {
        limit = true;
        request.cancel();
      }
    }
    request.on("columnMetadata", (cols) => {
      if (!Array.isArray(cols) || cols.length > 48 || sets.length >= 8)
        return exceeded();
      sets.push({
        columns: cols.map((col, i) => col.colName || "Column " + (i + 1)),
        rows: [],
      });
    });
    request.on("row", (cols) => {
      const set = sets.at(-1);
      if (limit || !set || !Array.isArray(cols) || set.rows.length >= 200)
        return exceeded();
      const row = cols.map(({ value }) => {
        if (value instanceof Date)
          return value.toISOString().replace("T00:00:00.000Z", "");
        if (Buffer.isBuffer(value)) return "0x" + value.toString("hex");
        if (typeof value === "bigint") return String(value);
        return value;
      });
      remaining.bytes -= Buffer.byteLength(JSON.stringify(row));
      if (remaining.bytes < 0) return exceeded();
      set.rows.push(row);
    });
    // sp_executesql scopes local temporary tables to one test case.
    connection.execSql(request);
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
