import { catalog, matches } from "../app/(admin)/admin/studio/lessons.ts";
import { stateSchema } from "../app/(admin)/admin/studio/model.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("Trainer cards have unique persisted keys and one complete recall example", () => {
  const cards = Object.values(catalog).flat();
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  for (const lang of ["cs", "sql"]) {
    assert.ok(catalog[lang].length >= 52);
    for (const c of catalog[lang]) {
      assert.ok(c.group && c.name && c.use && c.tip && c.result && c.answer);
      assert.ok(matches(lang, c.answer, c.answer));
      assert.ok(!matches(lang, "", c.answer));
      assert.equal((c.before + c.answer + c.after).includes("~"), false);
    }
  }
  const syntax = {
    language: "sql",
    cs: catalog.cs[0].id,
    sql: catalog.sql[1].id,
    reviews: Object.fromEntries(
      cards.map((c) => [c.id, { stage: 2, due: 100, star: true }]),
    ),
  };
  assert.deepEqual(stateSchema.shape.syntax.parse(syntax), syntax);
});
test("Recall tolerates spacing and SQL keyword case while protecting literal values", () => {
  assert.ok(matches("sql", "count ( * ) ;", "COUNT(*)"));
  assert.ok(!matches("sql", "'paid'", "'Paid'"));
  assert.ok(!matches("cs", "array.sort(a)", "Array.Sort(a)"));
  assert.ok(matches("cs", "Array.Sort ( a );", "Array.Sort(a)"));
  assert.ok(!matches("cs", "a == b", "a => b"));
  assert.ok(!matches("cs", "a . . b", "a..b"));
});

import { practice } from "../app/(admin)/admin/studio/syntaxPractice.ts";
import initSqlJs from "sql.js";

test("Every lesson has an editable example, a task and an output target", () => {
  for (const card of Object.values(catalog).flat()) {
    const lab = practice(card);
    assert.ok(lab.code && lab.task && lab.target, card.id);
    if (card.id.startsWith("cs-")) assert.match(lab.code, /Console\.WriteLine/);
  }
});

test("Each SQL starter returns rows and still needs work to meet the task", async () => {
  const SQL = await initSqlJs({
    locateFile: () => "public/runtime/sql-wasm.wasm",
  });
  for (const card of catalog.sql) {
    const { setup, code, target } = practice(card);
    const db = new SQL.Database();
    try {
      db.exec(setup);
      const rows = db
        .exec(code)[0]
        .values.map((row) => row.map((x) => x ?? "NULL").join(" | "));
      assert.ok(rows.length, card.id);
      assert.notEqual(rows.join("\n"), target, card.id);
    } finally {
      db.close();
    }
  }
});

test("Syntax editor drafts round-trip separately from recall and each other", () => {
  const data = {
    language: "cs",
    cs: "cs-array-sort",
    sql: "sql-top",
    reviews: {},
    editors: {
      "cs-array-sort": {
        example: "Console.WriteLine(1);",
        task: "",
        input: "2",
      },
      "sql-top": { task: "SELECT 1;" },
    },
  };
  assert.deepEqual(
    stateSchema.shape.syntax.parse(JSON.parse(JSON.stringify(data))),
    data,
  );
});
