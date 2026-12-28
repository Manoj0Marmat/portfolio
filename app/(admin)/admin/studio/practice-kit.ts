import type { Draft, Exercise } from "./model";
export function emptyDraft(): Draft {
  return {
    code: "",
    modified: 0,
    solved: false,
    reviewed: false,
    attempts: 0,
    answers: Array(6).fill(""),
  };
}
export function sameOutput(index: number, guess: string, expected: string) {
  if (!guess.trim()) return false;
  function normalize(value: string) {
    const parsed: unknown = JSON.parse(value);
    const anyOrder = [0, 13, 17, 18, 21, 22, 23, 25, 26].includes(index);
    return JSON.stringify(
      anyOrder && Array.isArray(parsed)
        ? parsed.map((x) => JSON.stringify(x)).sort()
        : parsed,
    );
  }
  try {
    return normalize(guess) === normalize(expected);
  } catch {
    return false;
  }
}
const schemas = [
  ["Employee (Dept char(1), Id int PRIMARY KEY, Salary int)"],
  [
    "Customers (Id int PRIMARY KEY)",
    "Orders (Id int PRIMARY KEY, CustomerId int, CreatedAt date, Status varchar(12))",
  ],
  ["Users (TenantId int, Id int PRIMARY KEY, Email varchar(50))"],
  [
    "Ledger (AccountId int, Id int PRIMARY KEY, PostedAt date, Amount decimal(12,2))",
  ],
  ["Logins (UserId int, AtUtc datetime2)"],
  [
    "Customers (Id int PRIMARY KEY)",
    "Orders (Id int PRIMARY KEY, CustomerId int, CreatedAt date, Status varchar(12))",
  ],
];
export function contract(index: number, ex: Exercise) {
  if (index >= 21) return schemas[index - 21].map((t) => "#" + t).join("\n");
  const signature = ex.solutions[0][3].match(/^static (.+?) \w+1(\(.*\))\s*$/m);
  if (!signature) return "";
  return "static " + signature[1] + " Solve" + signature[2];
}
type Row = (string | number | null)[];
function sqlKit(index: number, ex: Exercise, code: string) {
  function insert(table: string, rows: Row[]) {
    if (!rows.length) return "";
    const values = rows.map(
      (row) =>
        "(" +
        row
          .map((v) => {
            if (v === null) return "NULL";
            if (typeof v === "number") return String(v);
            return "'" + v.replaceAll("'", "''").replace(/[\r\n]/g, " ") + "'";
          })
          .join(", ") +
        ")",
    );
    return "INSERT #" + table + " VALUES " + values.join(", ") + ";\n";
  }
  function date(n: Row[number]) {
    return "202501" + String(n).padStart(2, "0");
  }
  const ddl = schemas[index - 21]
    .map((s) => "CREATE TABLE #" + s + ";")
    .join("\n");
  const clear = schemas[index - 21]
    .map((s) => "DELETE FROM #" + s.split(" ")[0] + ";")
    .join("\n");
  return (
    "-- Use a fresh, disposable SQL Server test session. Review your query before running.\nSET NOCOUNT ON;\n" +
    ddl +
    "\nGO\n" +
    ex.cases
      .map(([input, output], i) => {
        const [a, b] = JSON.parse("[" + input + "]");
        const rows = a as Row[];
        const data = [
          () => insert("Employee", rows),
          () =>
            insert(
              "Customers",
              [...new Set(rows.map((r) => r[0]))].map((id) => [id]),
            ) +
            insert(
              "Orders",
              rows.map(([c, id, d]) => [id, c, date(d), "Pending"]),
            ),
          () => insert("Users", rows),
          () =>
            insert(
              "Ledger",
              rows.map(([c, id, d, v]) => [c, id, date(d), v]),
            ),
          () =>
            insert(
              "Logins",
              rows.map(([id, d]) => [id, date(d)]),
            ),
          () =>
            insert(
              "Customers",
              a.map((id: number) => [id]),
            ) +
            insert(
              "Orders",
              b.map(([c, s]: Row, j: number) => [
                j + 1,
                c,
                date(1),
                s === "P" ? "Paid" : "Pending",
              ]),
            ),
        ][index - 21]();
        return (
          clear +
          "\n" +
          data +
          "-- Case " +
          (i + 1) +
          " expected " +
          output.replace(/[\r\n]/g, " ") +
          "\n" +
          code +
          "\nGO\n"
        );
      })
      .join("\n")
  );
}
function literal(v: unknown): string {
  if (Array.isArray(v)) return "[" + v.map(literal).join(", ") + "]";
  if (
    (typeof v === "number" && Number.isSafeInteger(v)) ||
    typeof v === "string" ||
    v === null
  )
    return JSON.stringify(v);
  throw Error("Invalid case");
}
export function kit(index: number, ex: Exercise, code: string, online = false) {
  if (index >= 21) return sqlKit(index, ex, code);
  const tests = ex.cases.map(([input, expected], i) => {
    const a = JSON.parse("[" + input + "]") as unknown[];
    let args = a.map(literal).join(", ");
    if ([6, 7, 9].includes(index))
      args = a.map((x) => "Chain(" + literal(x) + ")").join(", ");
    if (index === 8) args = "Chain(" + args + ")";
    if ([11, 12].includes(index)) args = "Build(" + args + ")";
    if (index === 14)
      args =
        "[" +
        (a[0] as unknown[][])
          .map((pair) => "(" + pair.map(literal).join(",") + ")")
          .join(",") +
        "]";
    let call = "Solve(" + args + ")";
    if ([6, 7, 9].includes(index)) call = "Values(" + call + ")";
    if (index === 0) call = "Pair(" + call + ")";
    if (index === 14) call += ".Select(x => new int[]{x.Item1,x.Item2})";
    if (online)
      return "case " + i + ": return JsonSerializer.Serialize(" + call + ");";
    return (
      "        Check(" +
      (i + 1) +
      ", " +
      call +
      ", " +
      JSON.stringify(expected) +
      ");"
    );
  });
  return `// .NET 10 file-based app. Review the code and run in a local test folder.
#nullable enable
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;

class Node { public int Value; public Node? Next; }
class Tree { public int Value; public Tree? Left, Right; }
class Exercise
{
    static Node? Chain(int[] values, int back = -1)
    {
        var nodes = values.Select(v => new Node { Value = v }).ToArray();
        for (int i=1; i<nodes.Length; i++) nodes[i-1].Next=nodes[i];
        if (back>=0) nodes[^1].Next=nodes[back];
        return nodes.FirstOrDefault();
    }
    static Tree? Build(int?[] a,int i=0) =>
        i>=a.Length || a[i] is not int v ? null :
        new Tree{Value=v,Left=Build(a,2*i+1),Right=Build(a,2*i+2)};
    static int[] Values(Node? node)
    {
        var result=new List<int>();
        while (node!=null) {
            if(result.Count>100) throw new Exception("Unexpected cycle");
            result.Add(node.Value); node=node.Next;
        }
        return result.ToArray();
    }
    static int[]? Pair((int,int)? pair) =>
        pair is { } p ? new int[]{p.Item1,p.Item2} : null;
    static string Normal(string json)
    {
        using var doc=JsonDocument.Parse(json);
        if (doc.RootElement.ValueKind!=JsonValueKind.Array || !Unordered)
            return JsonSerializer.Serialize(doc.RootElement);
        return JsonSerializer.Serialize(doc.RootElement.EnumerateArray()
            .Select(e=>e.GetRawText()).OrderBy(t=>t,StringComparer.Ordinal));
    }
    static readonly bool Unordered = ${[0, 13, 17, 18].includes(index)};
    static void Check(int i,object? result,string expected)
    {
        var actual=JsonSerializer.Serialize(result);
        var ok=Normal(actual)==Normal(expected);
        if(!ok) Environment.ExitCode=1;
        Console.WriteLine($"Case {i} {(ok?"PASS":"FAIL")}   {actual}   expected {expected}");
    }

${online ? '#line 1 "Solution.cs"' : ""}
${code}
${
  online
    ? "#line default\n public static string Test(int id){switch(id){" +
      tests.join("\n") +
      "default:throw new ArgumentException();}}"
    : `static void Main()
    {
${tests.join("\n")}
    }`
}
}
`;
}

export function sqlSetups(index: number, ex: Exercise) {
  const [schema, ...cases] = sqlKit(index, ex, "").split("\nGO\n");
  return cases
    .slice(0, 6)
    .map(
      (c) => schema.split("SET NOCOUNT ON;")[1] + "\n" + c.split("-- Case ")[0],
    );
}
