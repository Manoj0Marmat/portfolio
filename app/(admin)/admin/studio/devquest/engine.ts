import { z } from "zod";
import type { Card } from "./content";
const n = z.int().nonnegative();
const key = z.string().regex(/^[a-zA-Z0-9-]{1,100}$/);
const counter = z.object({ count: n, right: n, ms: n, xp: n });
export const eventSchema = z.object({
  id: key,
  at: n,
  game: n.max(15),
  topic: z.string().max(50),
  level: n.max(2),
  ok: z.boolean(),
  ms: n.max(300000),
  hint: z.boolean(),
  session: key,
  token: key,
});
export type Attempt = z.infer<typeof eventSchema>;
export const questSchema = z.object({
  days: z.record(z.string().regex(/^\d{4}-\d\d-\d\d$/), counter),
  byTopic: z.record(z.string().max(60), counter),
  byGame: z.record(z.string().max(10), counter),
  byLevel: z.record(z.string().max(10), counter),
  memory: z.record(
    key,
    z.object({ stage: n.max(6), due: n, miss: n, first: z.boolean() }),
  ),
  lastSession: key.optional(),
  sessionScore: n.optional(),
  history: z.array(eventSchema).max(150),
  sessions: n,
  best: n,
  goal: n.min(1).max(100),
  custom: z
    .array(
      z.object({
        id: key,
        topic: z.string().min(1).max(40),
        term: z.string().min(1).max(100),
        use: z.string().min(1).max(350),
        example: z.string().max(1000),
        why: z.string().min(1).max(500),
      }),
    )
    .max(200),
  snippets: z.partialRecord(z.enum(["cs", "sql", "ng"]), z.string().max(16000)),
  imported: z.array(key).max(500),
  last: z.string().max(100).optional(),
});
export type Quest = z.infer<typeof questSchema>;
export function fresh(): Quest {
  return {
    days: {},
    byTopic: {},
    byGame: {},
    byLevel: {},
    memory: {},
    history: [],
    sessions: 0,
    best: 0,
    goal: 5,
    custom: [],
    snippets: {},
    imported: [],
  };
}
export function dateKey(t: number) {
  const d = new Date(t);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const zero = { count: 0, right: 0, ms: 0, xp: 0 };
export function record(q: Quest, e: Attempt): Quest {
  if (q.history.some((x) => x.token === e.token)) return q;
  const old = q.memory[e.id];
  const early = !!old && old.due > e.at && old.stage > 0 && e.ok && !e.hint;
  const stage = early
    ? old.stage
    : e.ok
      ? e.hint
        ? 1
        : Math.min(6, (old?.stage ?? 0) + 1)
      : 0;
  const due = early
    ? old.due
    : e.at +
      (!stage
        ? 600000
        : (e.ms > 45000
            ? Math.min(3, [0, 1, 3, 7, 14, 30, 75][stage])
            : [0, 1, 3, 7, 14, 30, 75][stage]) * 86400000);
  const xp = e.ok
    ? early
      ? 2
      : e.hint
        ? 5
        : e.game === 14
          ? 100
          : [1, 2, 7, 8].includes(e.game)
            ? 15
            : 10
    : 0;
  function inc(map: Quest["days"], k: string) {
    const v = map[k] ?? zero;
    return {
      ...map,
      [k]: {
        count: v.count + 1,
        right: v.right + Number(e.ok),
        ms: v.ms + e.ms,
        xp: v.xp + xp,
      },
    };
  }
  const history = [e, ...q.history].sort((a, b) => b.at - a.at).slice(0, 150);
  return {
    ...q,
    history,
    days: inc(q.days, dateKey(e.at)),
    byGame: inc(q.byGame, String(e.game)),
    byTopic: inc(q.byTopic, e.topic),
    byLevel: inc(q.byLevel, String(e.level)),
    sessions: q.sessions + Number(q.lastSession !== e.session),
    lastSession: e.session,
    sessionScore:
      (q.lastSession === e.session ? (q.sessionScore ?? 0) : 0) + Number(e.ok),
    best: Math.max(
      q.best,
      (q.lastSession === e.session ? (q.sessionScore ?? 0) : 0) + Number(e.ok),
    ),
    memory: {
      ...q.memory,
      [e.id]: {
        stage,
        due,
        first: old?.first ?? (e.ok && !e.hint),
        miss: (old?.miss ?? 0) + Number(!e.ok),
      },
    },
  };
}
export const games = [
  "Rapid Fire",
  "Bug Hunter",
  "Code Puzzle",
  "Predict Output",
  "Memory Match",
  "Syntax Sniper",
  "SQL Detective",
  "Query Optimizer",
  "Architecture Builder",
  "Data Type Challenge",
  "Concept Battle",
  "Exception Hunter",
  "RxJS Challenge",
  "Stack & Queue",
  "Boss Battle",
  "Quick Practice",
];
export const rules = [
  "Beat the one-minute clock",
  "Tap the faulty line",
  "Rebuild the snippet",
  "Trace changing values",
  "Pair three concepts",
  "Fill the missing code",
  "Pick the query",
  "Choose an access path",
  "Sequence a system",
  "Identify ranges and sizes",
  "Pick the better fit",
  "Name the exception",
  "Choose the right operator",
  "Simulate push and pop",
  "Investigate an incident",
  "Choose a topic and pace",
];
export type Question = {
  id: string;
  topic: string;
  level: number;
  prompt: string;
  code?: string;
  answer: string;
  options: string[];
  why: string;
  kind?: "order" | "memory" | "type" | "bug";
  pairs?: string[];
};
export function mix<T>(a: T[]) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export function deck(all: Card[], game: number): Question[] {
  const result: Question[] = [];
  function add(
    topic: string,
    level: number,
    prompt: string,
    answer: string,
    wrong: string[],
    why: string,
    code?: string,
    kind?: Question["kind"],
  ) {
    result.push({
      topic,
      level,
      prompt,
      answer,
      options: mix([answer, ...wrong]),
      why,
      code,
      kind,
      id: "g" + game + "-" + result.length,
    });
  }
  const num = () => 1 + Math.floor(Math.random() * 45);
  if ([0, 4, 5, 10, 12, 15].includes(game)) {
    const rx = [
      "switchMap",
      "concatMap",
      "mergeMap",
      "exhaustMap",
      "debounceTime",
      "distinctUntilChanged",
      "BehaviorSubject",
      "takeUntilDestroyed",
    ];
    const pool =
      game === 12
        ? all.filter((c) => c.topic === "Angular" && rx.includes(c.term))
        : game === 5
          ? all.filter((c) => /^(cs|sql)-/.test(c.id))
          : all;
    for (const c of pool) {
      const seen = new Set([c.term, c.use]);
      const others = mix(
        pool.filter((v) => {
          if (v.topic !== c.topic || seen.has(v.term) || seen.has(v.use))
            return false;
          seen.add(v.term);
          seen.add(v.use);
          return true;
        }),
      );
      const level =
        /System design|Patterns|Azure/.test(c.topic) ||
        /window|concurr|transaction|rank|apply|mergeMap|switchMap|aggregate/i.test(
          c.term,
        )
          ? 2
          : /Angular|Testing|DSA|\.NET|JS/.test(c.topic) ||
              c.example.length > 65
            ? 1
            : 0;
      const q: Question = {
        id: c.id,
        topic: c.topic,
        level,
        prompt: c.use,
        answer: c.term,
        options: mix([
          c.term,
          ...others.slice(0, game === 10 ? 1 : 3).map((v) => v.term),
        ]),
        why: c.why,
        code: undefined,
      };
      if (game === 4) {
        const a = [c, ...others.slice(0, 2)];
        q.kind = "memory";
        q.prompt = "Match each term with its use.";
        q.pairs = a.map((v) => v.term);
        q.options = mix(a.map((v) => v.use));
        q.answer = JSON.stringify(a.map((v) => v.use));
      }
      if (game === 5) {
        q.kind = "type";
        q.prompt = c.use;
        q.code = c.gap;
        q.answer = c.fill ?? c.term;
      }
      result.push(q);
    }
  }
  if (game === 1) {
    const bugs = [
      [
        "C#",
        "Which loop condition causes an out-of-range index?",
        "int[] a = [2,5];\nfor (int i=0; i<=a.Length; i++)\n    Console.WriteLine(a[i]);",
        1,
        "Use i < a.Length. The final valid index is Length − 1.",
      ],
      [
        "SQL Server",
        "A customer without orders disappears.",
        "SELECT c.Id\nFROM Customers c\nLEFT JOIN Orders o ON c.Id=o.CustomerId\nWHERE o.Status='Paid'",
        3,
        "Move the status predicate into ON to preserve unmatched rows.",
      ],
      [
        "C#",
        "This update should increment the count.",
        "int n = 4;\nn = n++;\nConsole.WriteLine(n);",
        1,
        "Post-increment yields the original value. The assignment writes it back.",
      ],
      [
        "Angular",
        "The newest search must replace older requests.",
        "terms.pipe(\n  debounceTime(200),\n  mergeMap(t => search(t))\n).subscribe(render);",
        2,
        "switchMap unsubscribes from the previous inner request.",
      ],
      [
        "JS / TS",
        "Zero is a valid setting but the result becomes 10.",
        "const limit = 0;\nconst size = limit || 10;\nshow(size);",
        1,
        "Use ?? when only null and undefined should trigger the fallback.",
      ],
      [
        "C#",
        "Find the statement that loses precision before assignment.",
        "int total = 7;\nint count = 2;\ndouble average = total / count;",
        2,
        "Cast one operand to double before dividing.",
      ],
    ];
    for (const [topic, prompt, code, i, why] of bugs as [
      string,
      string,
      string,
      number,
      string,
    ][]) {
      const lines = code.split("\n");
      add(topic, 1, prompt, lines[i], [], why, undefined, "bug");
      result.at(-1)!.options = lines;
    }
  }
  if (game === 2 || game === 8) {
    const tasks =
      game === 2
        ? [
            [
              "C#",
              "Declare the array first, then sum and print",
              "int[] a = [2, 3];|int total = 0;|foreach (var x in a)|    total += x;|Console.WriteLine(total);",
              "Declare the array first, initialize the total, accumulate, then print.",
            ],
            [
              "SQL Server",
              "Count repeat customers by ID",
              "SELECT CustomerId, COUNT(*)|FROM Orders|GROUP BY CustomerId|HAVING COUNT(*) > 1|ORDER BY CustomerId;",
              "Write clauses in grammar order even though logical evaluation differs.",
            ],
            [
              "JS / TS",
              "Double the numbers and display",
              "const a = [1,2];|const b = a.map(n => n * 2);|console.log(b);",
              "Each step uses a value created earlier.",
            ],
            [
              "Angular",
              "Show the latest search after a quiet period",
              "terms.pipe(|  debounceTime(300),|  switchMap(term => api.search(term))|).subscribe(render);",
              "Wait for input to settle before opening the next request.",
            ],
          ]
        : [
            [
              "System design",
              "Cache-aside read on a miss",
              "Lookup key|Observe miss|Fetch from database|Populate cache|Return cached value",
              "Read the source only on a miss and populate before returning here.",
            ],
            [
              "System design",
              "Reliable event delivery through an outbox",
              "Begin transaction|Write order and outbox record|Commit transaction|Relay publishes event|Consumer deduplicates",
              "The commit must precede publication.",
            ],
            [
              "Azure / DevOps",
              "Promote a tested staging slot",
              "Build artifact|Deploy to staging|Smoke test staging|Swap into production|Check production health",
              "Test the staged artifact before switching traffic.",
            ],
            [
              ".NET",
              "Apply a protected endpoint pipeline",
              "Route request|Authenticate identity|Authorize policy|Execute protected handler",
              "Policy checks need the authenticated principal.",
            ],
          ];
    for (const [topic, prompt, sequence, why] of tasks) {
      const lines = sequence.split("|");
      add(topic, 1, prompt, lines[0], lines.slice(1), why, undefined, "order");
      result.at(-1)!.answer = JSON.stringify(lines);
    }
  }
  if (game === 3 || game === 13)
    for (let i = 0; i < 6; i++) {
      const a = num(),
        b = a + num(),
        c = b + num(),
        stack = i % 2 === 0;
      if (game === 3) {
        const value = [a, a + 1, Math.floor(b / a), b % a, a * 2, b - a][i];
        const expr = ["x++", "++x", "y / x", "y % x", "x << 1", "y - x"][i];
        add(
          "C#",
          i < 2 ? 0 : 1,
          "What is printed?",
          String(value),
          [String(value + 1), String(value - 1), String(value + 2)],
          [
            "Post-increment returns the old value.",
            "Pre-increment returns the new value.",
            "Integer division truncates toward zero.",
            "The remainder is left after division.",
            "A left shift by one doubles these small values.",
            "Subtract x from y.",
          ][i],
          "int x = " + a + ", y = " + b + ";\nConsole.WriteLine(" + expr + ");",
        );
      } else {
        const data = [a, b, c],
          removed = stack ? data.pop() : data.shift();
        if (i >= 2) data.push(c + 5);
        if (i >= 4) {
          if (stack) data.pop();
          else data.shift();
        }
        const answer = stack ? data.at(-1) : data[0];
        add(
          "DSA",
          i < 2 ? 0 : 1,
          "Which value does Peek return?",
          String(answer),
          [a, b, c, c + 5]
            .filter((x) => x !== answer)
            .slice(0, 3)
            .map(String),
          (stack ? "LIFO" : "FIFO") +
            " removes " +
            removed +
            " first. Remaining in insertion order: " +
            data.join(", "),
          (stack ? "Stack · Push " : "Queue · Enqueue ") +
            [a, b, c].join(", ") +
            "\n" +
            (stack ? "Pop" : "Dequeue") +
            (i >= 2 ? "\n" + (stack ? "Push " : "Enqueue ") + (c + 5) : "") +
            (i >= 4 ? "\n" + (stack ? "Pop" : "Dequeue") : "") +
            "\nPeek",
        );
      }
    }
  const scenarios: Record<number, string[][]> = {
    6: [
      [
        "Rows x = 1, NULL, 1. Return 2.",
        "COUNT(x)",
        "COUNT(*)",
        "COUNT(DISTINCT x)",
        "SUM(DISTINCT x)",
        "COUNT(x) skips NULL and counts duplicate values.",
      ],
      [
        "Scores 9, 9, 7. Assign 1, 1, 2 in descending order.",
        "DENSE_RANK()",
        "RANK()",
        "ROW_NUMBER()",
        "COUNT(*)",
        "Use OVER (ORDER BY score DESC). Dense ranks leave no gap.",
      ],
      [
        "Return only keys with duplicates after grouping.",
        "HAVING COUNT(*) > 1",
        "WHERE COUNT(*) > 1",
        "HAVING COUNT(*) = 1",
        "SELECT DISTINCT",
        "HAVING filters groups.",
      ],
      [
        "Which expression produces NULL for a zero denominator d?",
        "10 / NULLIF(d,0)",
        "10 / ISNULL(d,1)",
        "10 / d",
        "10 / COALESCE(d,1)",
        "NULLIF turns zero into NULL before division.",
      ],
    ],
    7: [
      [
        "Indexed CreatedAt. Find one day of rows with a seek-friendly predicate.",
        "CreatedAt >= @d AND CreatedAt < DATEADD(day,1,@d)",
        "FORMAT(CreatedAt,'d') = @s",
        "YEAR(CreatedAt) = @y",
        "CreatedAt BETWEEN @d AND DATEADD(day,1,@d)",
        "The half-open range keeps the column bare and excludes the following midnight.",
      ],
      [
        "Look up one customer's latest orders by date. Which index best supports that order?",
        "(CustomerId, CreatedAt DESC)",
        "(Amount)",
        "(Status, Amount)",
        "(CreatedAt) INCLUDE (CustomerId)",
        "Seek on the equality key first and read in date order. Verify against an actual plan.",
      ],
      [
        "The UI needs two fields from a wide row. Reduce returned bytes.",
        "Project the two columns",
        "SELECT *",
        "Add DISTINCT to SELECT *",
        "Increase the timeout",
        "A narrow projection can also let a covering index satisfy the query.",
      ],
      [
        "Compare a slow query before and after a change.",
        "Measure reads, duration and actual plan with representative inputs",
        "Trust estimated cost alone",
        "Clear shared caches",
        "Measure only returned row count",
        "Use comparable inputs and multiple measurements.",
      ],
    ],
    9: [
      [
        "Signed 16-bit integer",
        "short",
        "ushort",
        "int",
        "byte",
        "−32,768 through 32,767.",
      ],
      [
        "Unsigned 8-bit range",
        "0 to 255",
        "−128 to 127",
        "0 to 256",
        "0 to 127",
        "Eight bits give 256 values including zero.",
      ],
      [
        "Maximum System.Int32",
        "2147483647",
        "2147483648",
        "65535",
        "4294967295",
        "The maximum is 2³¹ − 1.",
      ],
      [
        "Minimum System.Int32",
        "−2147483648",
        "−2147483647",
        "0",
        "−32768",
        "Two’s complement has one more negative value.",
      ],
      [
        "Size of decimal",
        "16 bytes",
        "4 bytes",
        "8 bytes",
        "32 bytes",
        "decimal has a 96-bit significand plus scale and sign information.",
      ],
      ["Unsigned 16-bit maximum", "65535", "65536", "32767", "255", "2¹⁶ − 1."],
    ],
    11: [
      [
        "int x = int.MaxValue; checked { x++; }",
        "OverflowException",
        "FormatException",
        "No exception",
        "ArgumentException",
        "Checked arithmetic rejects overflow.",
      ],
      [
        'int.Parse("x")',
        "FormatException",
        "OverflowException",
        "No exception",
        "InvalidCastException",
        "The text has no valid integer representation.",
      ],
      [
        "(new int[1])[1]",
        "IndexOutOfRangeException",
        "ArgumentNullException",
        "InvalidCastException",
        "No exception",
        "The only valid index is zero.",
      ],
      [
        "new List<int>().First()",
        "InvalidOperationException",
        "NullReferenceException",
        "No exception",
        "KeyNotFoundException",
        "First requires a matching element.",
      ],
      [
        "int z = 0; Console.WriteLine(10 / z);",
        "DivideByZeroException",
        "OverflowException",
        "No exception",
        "FormatException",
        "Integer division by zero throws.",
      ],
    ],
    14: [
      [
        "API p95 jumped to 8 s. Database CPU is 95%. Traces point to one query after a release. Best next diagnostic?",
        "Compare plans, reads and parameters before and after",
        "Double every timeout",
        "Restart all servers",
        "Add indexes on every column",
        "Identify the regressed operator or changed query shape before tuning.",
      ],
      [
        "Checkout times out after the payment provider charged the card. A retry arrives. Prevent a second charge.",
        "Reuse a durable idempotency key and reconcile provider status",
        "Retry with a fresh payment ID",
        "Retry twice in parallel",
        "Cache by amount only",
        "Use a unique key per purchase and persist the outcome. Reconcile uncertain states.",
      ],
      [
        "Order committed, but the process crashed before publishing its event. How do you prevent future losses?",
        "Atomic transactional outbox and idempotent consumers",
        "Publish from a background thread only",
        "Ignore the missing event",
        "Increase the HTTP timeout",
        "Store an outbox row in the order transaction and publish with retries.",
      ],
      [
        "After adding replicas, users sometimes cannot see their own recent edits. What targets the cause?",
        "Route dependent reads to the primary until replicas catch up",
        "Cache the stale response longer",
        "Add another lagging replica",
        "Disable concurrency checks",
        "Replica lag can violate read-after-write expectations.",
      ],
      [
        "A search screen sometimes shows stale results after fast typing. Old requests finish last. What changes the subscription behavior?",
        "Use switchMap for the search stream",
        "Run all requests with mergeMap",
        "Increase the API timeout",
        "Use a longer cache lifetime",
        "A new input replaces the previous inner stream. Handle errors inside the inner stream.",
      ],
    ],
  };
  for (const [prompt, answer, b, c, d, why] of scenarios[game] ?? [])
    add(
      game === 14 ? "System design" : game <= 7 ? "SQL Server" : "C#",
      game === 14 || game === 7 ? 2 : game === 9 ? 0 : 1,
      prompt,
      answer,
      [b, c, d],
      why,
    );
  return result;
}
