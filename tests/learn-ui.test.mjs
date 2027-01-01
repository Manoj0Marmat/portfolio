import test from "node:test";
import assert from "node:assert/strict";
import { highlight } from "../lib/learn/highlight.ts";
import { JOIN_PRESETS, joinCode, simulate } from "../lib/learn/sim/joins.ts";
import { heroScript, play } from "../lib/learn/sim/dictionary.ts";

test("every animation step points at a real line of the code shown beside it", () => {
  for (const mode of Object.keys(JOIN_PRESETS)) {
    const { sql, engine } = joinCode(mode);
    const frames = simulate(mode);
    for (const [n, f] of frames.entries()) {
      assert.ok(f.sqlLine === undefined || (f.sqlLine >= 0 && f.sqlLine < sql.length), `${mode} step ${n}: sqlLine ${f.sqlLine}`);
      if (f.engineLine !== undefined) {
        assert.ok(engine, `${mode} step ${n} points into engine steps that don't exist`);
        assert.ok(f.engineLine >= 0 && f.engineLine < engine.length, `${mode} step ${n}: engineLine ${f.engineLine}`);
      }
    }
    assert.ok(frames.every((f) => f.sqlLine !== undefined), `${mode}: every step highlights a query line`);
    if (engine) assert.ok(frames.some((f) => f.engineLine !== undefined), `${mode}: engine steps are highlighted`);
  }
  const { frames } = play(heroScript);
  assert.ok(frames.every((f) => f.line >= 0 && f.line < heroScript.length));
});

test("code highlights on the server for C# and T-SQL without losing text", () => {
  const cs = 'var d = new Dictionary<int, string>();\nd.Add(21, "Kolhapuri"); // token';
  const lines = highlight(cs, "cs");
  assert.equal(lines.length, 2);
  assert.equal(lines.map((l) => l.map((t) => t.text).join("")).join("\n"), cs);
  const kinds = new Set(lines.flat().map((t) => t.cls));
  assert.ok([...kinds].some((c) => c.includes("tok-keyword")), [...kinds].join(" "));
  assert.ok([...kinds].some((c) => c.includes("tok-string")));
  assert.ok([...kinds].some((c) => c.includes("tok-comment")));

  const sql = "SELECT s.Name, m.Score\nFROM Students AS s LEFT JOIN Marks AS m ON m.RollNo = s.RollNo;";
  const sqlLines = highlight(sql, "sql");
  assert.equal(sqlLines.map((l) => l.map((t) => t.text).join("")).join("\n"), sql);
  assert.ok(sqlLines.flat().some((t) => t.cls.includes("tok-keyword") && /JOIN/i.test(t.text)));
});
