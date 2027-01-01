// The T-SQL a topic shows, as jobs for tools/learn/record-tsql.mjs. The hash
// lets tests/learn-tsql.test.mjs notice an example edited without re-recording.
import { createHash } from "node:crypto";
import type { Topic } from "./types.ts";

export type SqlJob = { id: string; setup: string; code: string; hash: string };

const hash = (setup: string, code: string) =>
  createHash("sha256").update(setup + "\u0000" + code).digest("hex").slice(0, 16);

export function sqlJobs(topic: Topic): SqlJob[] {
  const setup = topic.sqlSetup ?? "";
  const jobs: SqlJob[] = [];
  for (const m of topic.groups.flatMap((g) => g.members))
    if (m.example?.lang === "sql") jobs.push({ id: m.id, setup, code: m.example.code, hash: hash(setup, m.example.code) });
  for (const d of topic.drills)
    if (d.kind === "predict" && d.lang === "sql") jobs.push({ id: d.id, setup, code: d.code, hash: hash(setup, d.code) });
  return jobs;
}
