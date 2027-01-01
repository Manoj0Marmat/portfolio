import test from "node:test";
import assert from "node:assert/strict";
import { highlight } from "../lib/learn/highlight.ts";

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
