import { test } from "node:test";
import assert from "node:assert/strict";
import { freeOnly, verifyFree } from "../lib/azureFree.ts";
import { catalog } from "../app/(admin)/admin/studio/lessons.ts";
import {
  nativeLesson,
  renderSets,
  judgeRows,
} from "../app/(admin)/admin/studio/sqlServer.ts";
import { stateSchema } from "../app/(admin)/admin/studio/model.ts";
test("Azure SQL rejects unverified, paid, offline and unrelated resources", () => {
  const props = {
    useFreeLimit: true,
    freeLimitExhaustionBehavior: "AutoPause",
    status: "Online",
  };
  const id = "/subscriptions/test";
  assert(freeOnly({ id, properties: props }, id));
  assert(freeOnly({ id, properties: { ...props, status: "Paused" } }, id));
  for (const mod of [
    { useFreeLimit: false },
    { useFreeLimit: "true" },
    { status: "Disabled" },
    { freeLimitExhaustionBehavior: "BillOverUsage" },
    { freeLimitExhaustionBehavior: undefined },
  ]) {
    assert(!freeOnly({ id, properties: { ...props, ...mod } }, id));
  }
  assert(!freeOnly({ id, properties: props }, id + "other"));
  assert(!freeOnly(null, id));
});
test("Azure control plane failures stop before using SQL", async (t) => {
  const config = {
    id: "/subscriptions/test",
    tenant: "tenant",
    client: "client",
    secret: "secret",
    server: "server",
    database: "studio-practice",
    password: "test",
  };
  const fn = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 }),
  );
  assert.equal(await verifyFree(config, new AbortController().signal), false);
  assert.equal(fn.mock.callCount(), 1);
});
test("All native lessons use original T-SQL and local temporary tables", () => {
  for (const card of catalog.sql) {
    const lab = nativeLesson(card);
    assert.equal(
      lab.code.replaceAll("#", ""),
      card.before + card.answer + card.after,
    );
    assert.doesNotMatch(
      lab.setup,
      /CREATE TABLE (?!#)|WITH RECURSIVE|\bTEXT\b/i,
    );
  }
});
test("Practice normalizes date and single-column results, without losing nulls", () => {
  const sets = [
    {
      columns: ["id", "start", "end"],
      rows: [[1, "2025-01-01", "2025-01-03"]],
    },
  ];
  assert.equal(judgeRows(25, sets), "[[1,1,3]]");
  assert.equal(judgeRows(26, [{ columns: ["id"], rows: [[2], [3]] }]), "[2,3]");
  assert.throws(() => judgeRows(25, []));
  assert.deepEqual(
    renderSets([{ columns: ["a", "b"], rows: [[1, null]] }]).values,
    [["1   |   NULL"]],
  );
});
test("SQLite and Azure drafts survive serialization independently", () => {
  const lab = { azure: "SELECT TOP (1) 1", sqlite: "SELECT 1 LIMIT 1" };
  assert.deepEqual(stateSchema.shape.playground.parse(lab), lab);
  const editors = {
    "sql-top": {
      example: lab.sqlite,
      azureExample: lab.azure,
      azureTask: "",
      task: "SELECT 2",
    },
  };
  assert.deepEqual(
    stateSchema.shape.syntax.unwrap().shape.editors.parse(editors),
    editors,
  );
});
