import test from "node:test";
import assert from "node:assert/strict";
import { advance, validate } from "../app/(admin)/admin/studio/debug-tools.ts";
import { kit, emptyDraft } from "../app/(admin)/admin/studio/practice-kit.ts";
import { stateSchema } from "../app/(admin)/admin/studio/model.ts";
import { compiler } from "../public/compiler.mjs";
import { inspect } from "../public/sql-debug.mjs";
import { sqlRunner } from "../public/sql-runner.mjs";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";

test("debug metadata round trips without changing verdicts", () => {
  const draft = {
    ...emptyDraft(),
    solved: true,
    attempts: 4,
    verdict: Array(6).fill("3"),
    debug: {
      selected: 6,
      input: "[1,2]",
      expected: "3",
      watches: "a",
      breaks: [2],
      checkpoint: 12,
      failure: { input: "[2]", expected: "2", actual: "3" },
      notes: [
        {
          day: 100,
          category: "Logic",
          stage: 1,
          input: "[1,2]",
          text: "Check first index",
        },
      ],
    },
  };
  const data = stateSchema.shape.drafts.parse(
    JSON.parse(JSON.stringify({ 0: draft })),
  );
  assert.deepEqual(data[0], draft);
  assert.throws(() => validate("[],alert()", ""));
  assert.throws(() => validate('{"key":"value"}', ""));
  validate("[2,3], 5", "[0,1]");
});
test("debug SQL uses the same result and isolates each database", async () => {
  const run = await sqlRunner();
  const setup = "CREATE TABLE A(x int); INSERT INTO A VALUES(2),(3),(3);";
  const code =
    "SELECT x, COUNT(*) FROM A WHERE x>1 GROUP BY x HAVING COUNT(*)>1";
  const { actual, steps } = run(setup, code, 21, inspect);
  assert.equal(actual, run(setup, code, 21));
  assert.equal(actual, "[[3,2]]");
  assert.deepEqual(
    steps.map((s) => s[1][0]),
    ["Input · A", "FROM", "WHERE", "GROUP BY", "HAVING", "SELECT"],
  );
  assert.equal(steps[3][2].rows.length, 2);
  assert.equal(
    run(setup, "WITH C AS (SELECT * FROM A) SELECT * FROM C", 21, inspect).steps
      .length,
    4,
  );
});
test("browser C# debugger records real values, handles recursion and leaves normal judging intact", async () => {
  const p = await compiler(
    gunzipSync(fs.readFileSync("public/runtime/assemblies.bin")),
    JSON.parse(fs.readFileSync("public/runtime/manifest.json")),
  );
  const source = (code) =>
    kit(2, { cases: [["[2,3],5", "5", ""]] }, code, true);
  const code = `static int Solve(int[] a,int k) {
    var map=new Dictionary<int,int>();
    for(int i=0;i<a.Length;i++) map[i]=a[i];
    Console.WriteLine("ok");
    int total=Sum(a,0);
    return total;
  }
  static int Sum(int[] a,int i) {
    if(i==a.Length) return 0;
    return a[i]+Sum(a,i+1);
  }`;
  assert.equal(p.CompileDebug(source(code)), "");
  const out = JSON.parse(p.RunDebug(0)),
    steps = JSON.parse(out.steps);
  assert.equal(out.actual, "5");
  assert.equal(out.console.trim(), "ok");
  assert.deepEqual(steps.at(-1)[2].map, { 0: 2, 1: 3 });
  assert.equal(steps.at(-1)[2].total, 5);
  assert.equal(
    advance(steps, 0, "continue", [4]),
    steps.findIndex((s) => s[0] === 4),
  );
  assert.equal(
    advance(
      steps,
      steps.findIndex((s) => s[0] === 5),
      "over",
      [],
    ),
    steps.length - 1,
  );
  assert.equal(
    advance(
      steps,
      steps.findIndex((s) => s[1].length === 2),
      "out",
      [],
    ),
    steps.length - 1,
  );
  assert.equal(
    p.CompileDebug(
      source("static int Solve(int[] a,int k){while(true){k++;}}"),
    ),
    "",
  );
  assert.match(JSON.parse(p.RunDebug(0)).actual, /Trace limit/);
  assert.match(
    p.CompileDebug(source("static int Solve(int[] a,int k){return xxx;}")),
    /Solution.cs/,
  );
  assert.equal(p.Compile(source("static int Solve(int[] a,int k)=>k;")), "");
  assert.equal(p.Run(0), "5");
});

test("SQL stops map to original editor columns through comments, joins and multiline clauses", async () => {
  const run = await sqlRunner();
  const setup =
    "CREATE TABLE #Customers(Id int); INSERT #Customers VALUES(1),(2); CREATE TABLE #Orders(CustomerId int); INSERT #Orders VALUES(2);";
  const source =
    "\n-- SELECT ignored\nSELECT c.Id,\n  'WHERE' AS label\nFROM #Customers c LEFT JOIN #Orders o\n  ON o.CustomerId=c.Id\nWHERE c.Id > 0 /* ORDER BY */ ORDER BY c.Id LIMIT 1;";
  const { steps, plan, actual } = run(setup, source, 21, inspect);
  assert.equal(actual, run(setup, source, 21));
  assert.ok(plan.rows.length);
  assert.deepEqual(
    steps.map(([line, , , { from, to }]) => [
      line,
      source.split("\n")[line - 1].slice(from, to),
    ]),
    [
      [5, "#Customers"],
      [5, "#Orders"],
      [5, "FROM #Customers c"],
      [5, "LEFT JOIN #Orders o"],
      [6, "ON o.CustomerId=c.Id"],
      [7, "WHERE c.Id > 0"],
      [3, "SELECT c.Id,"],
      [4, "'WHERE' AS label"],
      [7, "ORDER BY c.Id"],
      [7, "LIMIT 1"],
    ],
  );
  assert.equal(steps[3][3].total, 2);
  assert.equal(steps[4][3].part, 2);
  assert.equal(steps.at(-1)[2].rows.length, 1);
});
test("CTE and window previews keep nested ORDER BY separate from outer sorting", async () => {
  const run = await sqlRunner();
  const query =
    ";WITH c AS (SELECT x FROM A),\nd AS (SELECT x FROM c WHERE x>0)\nSELECT ROW_NUMBER() OVER (ORDER BY x) AS n, x\nFROM d\nORDER BY n DESC;";
  const { steps } = run(
    "CREATE TABLE A(x int);INSERT INTO A VALUES(1),(2);",
    query,
    21,
    inspect,
  );
  assert.deepEqual(
    steps.map((s) => s[1][0]),
    ["Input · A", "CTE · c", "CTE · d", "FROM", "SELECT", "ORDER BY"],
  );
  assert.equal(steps.at(-1)[2].rows[0][0], 2);
  assert.ok(steps.every((s) => s[0] > 0 && !s[2].unavailable));
});
