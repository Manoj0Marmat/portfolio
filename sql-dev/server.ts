import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { z } from "zod";
import { engine, execute } from "./docker";
import { enabled } from "./config";
import { QueryError } from "../lib/sqlQuery";

const port = Number(process.env.STUDIO_TEST_PORT || 4317);
const local = "http://127.0.0.1:" + port;
const cloud = process.env.CODESPACE_NAME;
const origins = new Set([local, "http://localhost:" + port]);
if (cloud) origins.add("https://" + cloud + "-" + port + ".app.github.dev");
const bundle = buildSync({
  entryPoints: ["sql-dev/client.tsx"],
  outfile: "workspace.js",
  bundle: true,
  write: false,
  jsx: "automatic",
  define: {
    "process.env.NODE_ENV": '"production"',
    __STUDIO_SQL_PREVIEW__: "true",
  },
});
const assets = new Map(
  bundle.outputFiles.map((f) => [
    f.path.endsWith(".css") ? "/workspace.css" : "/workspace.js",
    f.contents,
  ]),
);
const valid = z
  .object({
    code: z.string().trim().min(1).max(16000),
    setups: z.array(z.string().max(8000)).min(1).max(6),
  })
  .strict();
const html =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Studio SQL development</title><link rel="stylesheet" href="/workspace.css"><body style="background:#090e1a;margin:16px;font-family:system-ui"><div id="root"></div><script src="/workspace.js"></script></body></html>';
const server = createServer(async (req, res) => {
  const path = (req.url ?? "").split("?")[0];
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!Array.from(origins).some((o) => new URL(o).host === req.headers.host))
    return send(403, { error: "Invalid host" });
  if (req.method === "GET") {
    if (path === "/") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.end(html);
    }
    if (assets.has(path)) {
      res.setHeader(
        "Content-Type",
        path.endsWith(".css") ? "text/css" : "text/javascript",
      );
      return res.end(assets.get(path));
    }
    if (
      /^\/(?:judge\.mjs|devquest-lab\.mjs|sql-runner\.mjs|sql-debug\.mjs|compiler\.mjs|runtime\/(?:sqlite\.js|sql-wasm\.wasm))$/.test(
        path,
      )
    ) {
      res.setHeader(
        "Content-Type",
        path.endsWith(".wasm") ? "application/wasm" : "text/javascript",
      );
      return res.end(readFileSync("public" + path));
    }
    return send(404, {});
  }
  if (
    req.method !== "POST" ||
    !origins.has(req.headers.origin ?? "") ||
    req.headers["x-studio"] !== "1" ||
    req.headers["content-type"] !== "application/json"
  )
    return send(403, { error: "Invalid request" });
  try {
    if (path === "/engine/stop") await engine.stop();
    if (path === "/engine/status" || path === "/engine/stop")
      return send(200, { status: engine.status(), enabled: enabled() });
    if (path !== "/api/studio/sql") return send(404, {});
    let raw = "";
    req.setEncoding("utf8");
    for await (const piece of req) {
      raw += piece;
      if (raw.length > 100000) return send(413, { error: "Request too large" });
    }
    const body = valid.safeParse(JSON.parse(raw));
    if (!body.success) return send(400, { error: "Check the SQL batch." });
    const controller = new AbortController();
    res.once("close", () => controller.abort());
    const results = await execute(
      body.data.code,
      body.data.setups,
      AbortSignal.any([controller.signal, AbortSignal.timeout(50000)]),
    );
    send(200, { results });
  } catch (e) {
    if (e instanceof QueryError) return send(422, { error: e.message });
    send(503, {
      error:
        "SQL Server unavailable or busy. Check Docker setup or switch to SQLite.",
    });
  }
});
server.listen(port, "127.0.0.1", () =>
  console.log("Private SQL development preview at " + local),
);
for (const event of ["SIGINT", "SIGTERM"])
  process.once(event, () => {
    server.close(() => {
      void engine
        .stop()
        .catch(() => console.error("Check the studio-sql-dev container."));
    });
  });
