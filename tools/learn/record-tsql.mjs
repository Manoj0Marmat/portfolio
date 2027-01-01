// Records what SQL Server 2025 really returns for every T-SQL example on the
// learn pages, into lib/learn/verified/tsql/<topic>.json. Needs LocalDB.
// Run from the repo root after changing any SQL example or a topic's setup:
//   node --experimental-strip-types tools/learn/record-tsql.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TOPICS } from "../../lib/learn/content/index.ts";
import { sqlJobs } from "../../lib/learn/sql-jobs.ts";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "katta-tsql-"));
for (const topic of TOPICS.filter((t) => t.track === "sql")) {
  const jobs = sqlJobs(topic);
  const jobsFile = path.join(tmp, `${topic.slug}.jobs.json`);
  const outFile = path.join(tmp, `${topic.slug}.out.json`);
  fs.writeFileSync(jobsFile, JSON.stringify(jobs));
  const log = execFileSync(
    "powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", fileURLToPath(new URL("record-tsql.ps1", import.meta.url)), "-Jobs", jobsFile, "-Out", outFile],
    { encoding: "utf8" },
  );
  const { server, results } = JSON.parse(fs.readFileSync(outFile, "utf8").replace(/^﻿/, ""));
  const examples = Object.fromEntries(jobs.map((j) => [j.id, { hash: j.hash, ...results[j.id] }]));
  const target = new URL(`../../lib/learn/verified/tsql/${topic.slug}.json`, import.meta.url);
  fs.writeFileSync(target, JSON.stringify({ server, recordedAt: new Date().toISOString().slice(0, 10), examples }, null, 1) + "\n");
  const failed = Object.entries(examples).filter(([, r]) => r.error);
  console.log(`${topic.slug}: ${log.trim()}${failed.length ? ` · ${failed.length} failed: ${failed.map(([id, r]) => `${id}: ${r.error}`).join("; ")}` : ""}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
