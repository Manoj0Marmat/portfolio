import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TOPICS } from "../lib/learn/content/index.ts";
import { sqlJobs } from "../lib/learn/sql-jobs.ts";
import { finalRows, MARKS, STUDENTS } from "../lib/learn/sim/joins.ts";

const verified = (slug) =>
  JSON.parse(fs.readFileSync(new URL(`../lib/learn/verified/tsql/${slug}.json`, import.meta.url)));
const canon = (rows) => rows.map((r) => JSON.stringify(r)).sort();
const joins = TOPICS.find((t) => t.slug === "joins");
const recorded = verified("joins").examples;

test("every T-SQL example on a page has a fresh SQL Server recording", () => {
  for (const topic of TOPICS.filter((t) => t.track === "sql")) {
    const file = verified(topic.slug);
    assert.match(file.server, /SQL Server 2025/);
    for (const job of sqlJobs(topic)) {
      const r = file.examples[job.id];
      assert.ok(r, `${topic.slug} › ${job.id} was never recorded; run tools/learn/record-tsql.mjs`);
      assert.equal(r.hash, job.hash, `${topic.slug} › ${job.id} changed since it was recorded; run tools/learn/record-tsql.mjs`);
      assert.equal(r.error, undefined, `${topic.slug} › ${job.id} failed on SQL Server: ${r.error}`);
    }
  }
});

test("each logical join animation ends with exactly the rows SQL Server returned", () => {
  const pairs = {
    inner: "inner-join",
    left: "left-join",
    right: "right-join",
    full: "full-join",
    cross: "cross-join",
    exists: "exists",
    notExists: "not-exists",
  };
  for (const [mode, id] of Object.entries(pairs))
    assert.deepEqual(canon(finalRows(mode)), canon(recorded[id].sets[0].rows), `${mode} vs SQL Server's ${id}`);
});

test("every join algorithm returns the same rows; only the work differs", () => {
  const inner = canon(finalRows("inner"));
  for (const mode of ["nestedLoops", "nestedLoopsIndex", "merge", "hash"])
    assert.deepEqual(canon(finalRows(mode)), inner, mode);
  for (const id of ["nested-loops", "merge-join", "hash-match"])
    assert.deepEqual(recorded[id].sets[0].rows, [[inner.length]], `${id}: forcing the algorithm keeps ${inner.length} rows`);
});

test("numbers quoted on the JOINs page are what SQL Server returned", () => {
  for (const d of joins.drills.filter((d) => d.kind === "predict" && d.lang === "sql"))
    assert.equal(d.answer, String(recorded[d.id].sets.at(-1).rows.length), `${d.id}: answer vs real row count`);
  const [inOn, inWhere] = recorded["on-vs-where"].sets.map((s) => s.rows.length);
  assert.ok(joins.perf.find((p) => p.id === "where-undoes-left-join").numbers.includes(`${inOn} rows with the filter in ON, ${inWhere} row with it in WHERE`));
  const cross = STUDENTS.length * MARKS.length;
  assert.ok(joins.perf.find((p) => p.id === "missing-join-predicate").numbers.includes(`${cross} rows instead of ${recorded["inner-join"].sets[0].rows.length}`));
  assert.equal(recorded["not-in"].sets[0].rows.length, 0, "NOT IN with a NULL returns nothing");
  assert.deepEqual(recorded["not-exists"].sets[0].rows, [[5, "Vithal"]]);
});
