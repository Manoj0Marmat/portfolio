// Step-by-step model of joining two small registers: the logical join types
// (which rows come back) and the physical algorithms SQL Server picks between
// (how it finds them). tests/learn-tsql.test.mjs checks every logical result
// against the rows SQL Server 2025 actually returned for the same query.

export type Student = { RollNo: number; Name: string; City: string };
export type Mark = { RollNo: number | null; Subject: string; Score: number };
export type Cell = string | number | null;

export const STUDENTS: Student[] = [
  { RollNo: 1, Name: "Aarti", City: "Nashik" },
  { RollNo: 2, Name: "Ganesh", City: "Buldhana" },
  { RollNo: 3, Name: "Pooja", City: "Pune" },
  { RollNo: 4, Name: "Sai", City: "Nashik" },
  { RollNo: 5, Name: "Vithal", City: "Shegaon" },
];
export const MARKS: Mark[] = [
  { RollNo: 1, Subject: "Maths", Score: 91 },
  { RollNo: 1, Subject: "Marathi", Score: 84 },
  { RollNo: 2, Subject: "Maths", Score: 78 },
  { RollNo: 3, Subject: "Maths", Score: 88 },
  { RollNo: 4, Subject: "Maths", Score: 65 },
  { RollNo: 6, Subject: "Maths", Score: 70 },
];
export const SUBJECTS = ["Maths", "Marathi"];

/** Columns of every logical example: SELECT s.RollNo AS StudentRoll, s.Name, m.RollNo AS MarkRoll, m.Subject, m.Score */
export const COLUMNS = ["StudentRoll", "Name", "MarkRoll", "Subject", "Score"];

export type Mode =
  | "inner"
  | "left"
  | "right"
  | "full"
  | "cross"
  | "exists"
  | "notExists"
  | "nestedLoops"
  | "nestedLoopsIndex"
  | "merge"
  | "hash";

export type JoinFrame = {
  caption: string;
  /** Row being read on each side (index into STUDENTS / MARKS). */
  left?: number;
  right?: number;
  /** Rows already matched, per side. */
  matchedLeft: number[];
  matchedRight: number[];
  result: Cell[][];
  columns: string[];
  outcome?: "match" | "miss" | "null" | "done";
  /** Hash Match only: build-side buckets, each a list of student indexes. */
  buckets?: number[][];
  bucket?: number;
  phase?: "build" | "probe" | "scan" | "seek";
  comparisons: number;
  /** Times the inner input was scanned or sought: STATISTICS IO's "Scan count". */
  innerScans: number;
  /** Line of joinCode(mode).sql / .engine that this step is running. */
  sqlLine?: number;
  engineLine?: number;
};

const JOIN_WORD: Partial<Record<Mode, string>> = {
  inner: "INNER JOIN",
  left: "LEFT JOIN",
  right: "RIGHT JOIN",
  full: "FULL JOIN",
};
const HINT: Partial<Record<Mode, string>> = {
  nestedLoops: "OPTION (LOOP JOIN);",
  nestedLoopsIndex: "-- uses IX_Marks_RollNo",
  merge: "OPTION (MERGE JOIN);",
  hash: "OPTION (HASH JOIN);",
};
const ENGINE: Partial<Record<Mode, string[]>> = {
  nestedLoops: [
    "for each s in Students            -- outer input",
    "    for each m in Marks           -- inner input, read again",
    "        if m.RollNo = s.RollNo",
    "            output (s, m)",
  ],
  nestedLoopsIndex: [
    "for each s in Students",
    "    seek IX_Marks_RollNo for s.RollNo",
    "    for each m the seek found",
    "        output (s, m)",
  ],
  merge: [
    "s = first Student; m = first Mark  -- both sorted by RollNo",
    "while s and m remain",
    "    if s.RollNo = m.RollNo: output (s, m); m = next Mark",
    "    else if s.RollNo < m.RollNo: s = next Student",
    "    else: m = next Mark",
  ],
  hash: [
    "-- build phase: the smaller input",
    "for each s in Students: rack[s.RollNo % 3].add(s)",
    "-- probe phase",
    "for each m in Marks",
    "    for each s in rack[m.RollNo % 3]",
    "        if s.RollNo = m.RollNo: output (s, m)",
  ],
};

/** The T-SQL a mode runs and, for the algorithms, the steps the engine takes. */
export function joinCode(mode: Mode): { sql: string[]; engine?: string[] } {
  if (JOIN_WORD[mode])
    return {
      sql: [
        "SELECT s.RollNo, s.Name, m.Subject, m.Score",
        "FROM Students AS s",
        `${JOIN_WORD[mode]} Marks AS m`,
        "  ON m.RollNo = s.RollNo;",
      ],
    };
  if (mode === "cross")
    return {
      sql: [
        "SELECT s.RollNo, s.Name, sub.Subject",
        "FROM Students AS s",
        "CROSS JOIN (VALUES (N'Maths'), (N'Marathi'))",
        "  AS sub(Subject);",
      ],
    };
  if (mode === "exists" || mode === "notExists")
    return {
      sql: [
        "SELECT s.RollNo, s.Name",
        "FROM Students AS s",
        `WHERE ${mode === "exists" ? "EXISTS" : "NOT EXISTS"} (SELECT 1 FROM Marks AS m`,
        "  WHERE m.RollNo = s.RollNo);",
      ],
    };
  return {
    sql: ["SELECT s.Name, m.Subject, m.Score", "FROM Students AS s", "JOIN Marks AS m ON m.RollNo = s.RollNo", HINT[mode]!],
    engine: ENGINE[mode],
  };
}

const row = (s: Student | null, m: Mark | null): Cell[] => [
  s?.RollNo ?? null,
  s?.Name ?? null,
  m?.RollNo ?? null,
  m?.Subject ?? null,
  m?.Score ?? null,
];

export function simulate(mode: Mode): JoinFrame[] {
  const frames: JoinFrame[] = [];
  const result: Cell[][] = [];
  const matchedLeft = new Set<number>();
  const matchedRight = new Set<number>();
  let comparisons = 0;
  let innerScans = 0;
  let columns = COLUMNS;
  const push = (caption: string, extra: Partial<JoinFrame> = {}) =>
    frames.push({
      caption,
      matchedLeft: [...matchedLeft],
      matchedRight: [...matchedRight],
      result: result.map((r) => r.slice()),
      columns,
      comparisons,
      innerScans,
      ...extra,
    });
  const S = STUDENTS;
  const M = MARKS;

  switch (mode) {
    case "inner":
    case "left":
    case "nestedLoops": {
      const nl = mode === "nestedLoops";
      push(
        nl
          ? "Nested Loops: for each student (outer input), read the whole marks register (inner input)."
          : `${mode === "inner" ? "INNER" : "LEFT"} JOIN: take each student and look for marks with the same roll number.`,
        { phase: "scan", sqlLine: nl ? 2 : 1, engineLine: nl ? 0 : undefined },
      );
      S.forEach((s, i) => {
        innerScans++;
        let found = false;
        M.forEach((m, j) => {
          comparisons++;
          const hit = m.RollNo === s.RollNo;
          if (hit) {
            found = true;
            matchedLeft.add(i);
            matchedRight.add(j);
            result.push(row(s, m));
          }
          if (nl || hit)
            push(
              hit
                ? `${s.Name} (roll ${s.RollNo}) matches ${m.Subject} ${m.Score}: one result row.`
                : `Roll ${s.RollNo} vs mark row for roll ${m.RollNo ?? "NULL"}: no match.`,
              {
                left: i,
                right: j,
                outcome: hit ? "match" : "miss",
                phase: "scan",
                sqlLine: nl ? 2 : 3,
                engineLine: nl ? (hit ? 3 : 2) : undefined,
              },
            );
        });
        if (!found) {
          if (mode === "left") {
            result.push(row(s, null));
            push(`${s.Name} has no marks. LEFT JOIN keeps ${s.Name} anyway, with NULL in every Marks column.`, {
              left: i,
              outcome: "null",
              sqlLine: 2,
            });
          } else
            push(`${s.Name} (roll ${s.RollNo}) has no marks, so ${nl ? "an inner join" : "INNER JOIN"} drops ${s.Name}.`, {
              left: i,
              outcome: "miss",
              sqlLine: nl ? 2 : 3,
              engineLine: nl ? 1 : undefined,
            });
        }
      });
      push(
        nl
          ? `Done: ${comparisons} comparisons (5 students × 6 marks). The marks register was scanned ${innerScans} times, once per student.`
          : `${result.length} rows. ${mode === "inner" ? "Vithal (no marks) and roll 6 (no student) are both missing." : "Every student appears; roll 6 still doesn't."}`,
        { outcome: "done", sqlLine: 0 },
      );
      break;
    }
    case "right": {
      push("RIGHT JOIN: keep every mark row, and find its student.", { phase: "scan", sqlLine: 2 });
      M.forEach((m, j) => {
        let found = false;
        S.forEach((s, i) => {
          comparisons++;
          if (s.RollNo === m.RollNo) {
            found = true;
            matchedLeft.add(i);
            matchedRight.add(j);
            result.push(row(s, m));
            push(`${m.Subject} ${m.Score} belongs to ${s.Name}.`, { left: i, right: j, outcome: "match", sqlLine: 3 });
          }
        });
        if (!found) {
          result.push(row(null, m));
          push(`No student has roll ${m.RollNo}. RIGHT JOIN keeps the mark with NULL in the Students columns.`, {
            right: j,
            outcome: "null",
            sqlLine: 2,
          });
        }
      });
      push(`${result.length} rows: every mark, including the orphan roll 6. Vithal is missing.`, { outcome: "done", sqlLine: 0 });
      break;
    }
    case "full": {
      push("FULL JOIN: every student and every mark, matched where possible.", { phase: "scan", sqlLine: 2 });
      S.forEach((s, i) => {
        let found = false;
        M.forEach((m, j) => {
          comparisons++;
          if (m.RollNo === s.RollNo) {
            found = true;
            matchedLeft.add(i);
            matchedRight.add(j);
            result.push(row(s, m));
            push(`${s.Name} matches ${m.Subject} ${m.Score}.`, { left: i, right: j, outcome: "match", sqlLine: 3 });
          }
        });
        if (!found) {
          result.push(row(s, null));
          push(`${s.Name} has no marks: kept with NULLs on the Marks side.`, { left: i, outcome: "null", sqlLine: 2 });
        }
      });
      M.forEach((m, j) => {
        if (matchedRight.has(j)) return;
        result.push(row(null, m));
        push(`Mark for roll ${m.RollNo} matched no student: kept with NULLs on the Students side.`, {
          right: j,
          outcome: "null",
          sqlLine: 2,
        });
      });
      push(`${result.length} rows: the LEFT JOIN rows plus the unmatched marks.`, { outcome: "done", sqlLine: 0 });
      break;
    }
    case "cross": {
      columns = ["RollNo", "Name", "Subject"];
      push("CROSS JOIN pairs every student with every subject: an exam timetable grid. No ON clause.", {
        columns,
        sqlLine: 2,
      });
      S.forEach((s, i) => {
        SUBJECTS.forEach((subject) => {
          result.push([s.RollNo, s.Name, subject]);
        });
        push(`${s.Name} × ${SUBJECTS.length} subjects = ${SUBJECTS.length} rows.`, { left: i, outcome: "match", columns, sqlLine: 2 });
      });
      push(`${S.length} students × ${SUBJECTS.length} subjects = ${result.length} rows.`, { outcome: "done", columns, sqlLine: 0 });
      break;
    }
    case "exists":
    case "notExists": {
      columns = ["RollNo", "Name"];
      const keep = mode === "exists";
      push(
        keep
          ? "EXISTS (a semi join): keep a student if at least one mark exists. Stop at the first one."
          : "NOT EXISTS (an anti join): keep a student only if no mark exists.",
        { columns, sqlLine: 2 },
      );
      S.forEach((s, i) => {
        let hit = -1;
        for (let j = 0; j < M.length; j++) {
          comparisons++;
          if (M[j].RollNo === s.RollNo) {
            hit = j;
            break;
          }
        }
        if (hit >= 0) {
          matchedLeft.add(i);
          matchedRight.add(hit);
        }
        if ((hit >= 0) === keep) result.push([s.RollNo, s.Name]);
        const kept = keep
          ? M.filter((m) => m.RollNo === s.RollNo).length > 1
            ? `Kept once, even though ${s.Name} has several marks.`
            : "Kept."
          : "Dropped.";
        push(
          hit >= 0
            ? `${s.Name}: found a mark at row ${hit + 1} and stopped looking. ${kept}`
            : `${s.Name}: no marks at all. ${keep ? "Dropped." : "Kept."}`,
          { left: i, right: hit >= 0 ? hit : undefined, outcome: (hit >= 0) === keep ? "match" : "miss", columns, sqlLine: 3 },
        );
      });
      push(`${result.length} row${result.length === 1 ? "" : "s"}, each student at most once.`, { outcome: "done", columns, sqlLine: 0 });
      break;
    }
    case "nestedLoopsIndex": {
      push("Nested Loops with an index on Marks(RollNo): for each student, seek straight to that roll number.", {
        phase: "seek",
        sqlLine: 2,
        engineLine: 0,
      });
      const sorted = M.map((m, j) => ({ m, j })).sort((a, b) => (a.m.RollNo ?? -1) - (b.m.RollNo ?? -1));
      S.forEach((s, i) => {
        innerScans++;
        const hits = sorted.filter((x) => x.m.RollNo === s.RollNo);
        comparisons += hits.length + 1;
        if (!hits.length)
          push(`Seek for roll ${s.RollNo} lands between 4 and 6 and finds nothing: one check, no scan.`, {
            left: i,
            outcome: "miss",
            phase: "seek",
            sqlLine: 2,
            engineLine: 1,
          });
        hits.forEach(({ m, j }) => {
          matchedLeft.add(i);
          matchedRight.add(j);
          result.push(row(s, m));
          push(`Seek for roll ${s.RollNo} → ${m.Subject} ${m.Score}. No other rows are read.`, {
            left: i,
            right: j,
            outcome: "match",
            phase: "seek",
            sqlLine: 2,
            engineLine: 3,
          });
        });
      });
      push(
        `Done: ${comparisons} checks instead of 30. Scan count is still ${innerScans}: each seek counts as one in STATISTICS IO, but each reads only what it needs.`,
        { outcome: "done", sqlLine: 0 },
      );
      break;
    }
    case "merge": {
      push("Merge Join: both registers are sorted by roll number, so walk down them together like a zip.", {
        phase: "scan",
        sqlLine: 2,
        engineLine: 0,
      });
      innerScans = 1;
      let i = 0;
      let j = 0;
      while (i < S.length && j < M.length) {
        comparisons++;
        const a = S[i].RollNo;
        const b = M[j].RollNo ?? -1;
        if (a === b) {
          matchedLeft.add(i);
          matchedRight.add(j);
          result.push(row(S[i], M[j]));
          push(`${a} = ${b}: output ${S[i].Name} · ${M[j].Subject}, then move down the marks register.`, {
            left: i,
            right: j,
            outcome: "match",
            sqlLine: 2,
            engineLine: 2,
          });
          j++;
        } else if (a < b) {
          push(`${a} < ${b}: nothing more for ${S[i].Name}; move down the students register.`, {
            left: i,
            right: j,
            outcome: "miss",
            sqlLine: 2,
            engineLine: 3,
          });
          i++;
        } else {
          push(`${a} > ${b}: no student ${b}; move down the marks register.`, {
            left: i,
            right: j,
            outcome: "miss",
            sqlLine: 2,
            engineLine: 4,
          });
          j++;
        }
      }
      push(
        `Done: ${comparisons} comparisons and each register read once (Scan count 1). The catch: both inputs must arrive sorted, or SQL Server adds a Sort.`,
        { outcome: "done", sqlLine: 0, engineLine: 1 },
      );
      break;
    }
    case "hash": {
      const N = 3;
      const buckets: number[][] = Array.from({ length: N }, () => []);
      push("Hash Match, build phase: read the smaller input (students) and rack each roll number by RollNo % 3.", {
        phase: "build",
        buckets: buckets.map((b) => b.slice()),
        sqlLine: 2,
        engineLine: 0,
      });
      innerScans = 1;
      S.forEach((s, i) => {
        const b = s.RollNo % N;
        buckets[b].unshift(i);
        push(`Roll ${s.RollNo} → rack ${s.RollNo} % 3 = ${b}.`, {
          left: i,
          phase: "build",
          bucket: b,
          buckets: buckets.map((x) => x.slice()),
          sqlLine: 2,
          engineLine: 1,
        });
      });
      push("Probe phase: read each mark once, compute its rack, and compare only with the rolls in that rack.", {
        phase: "probe",
        buckets: buckets.map((x) => x.slice()),
        sqlLine: 2,
        engineLine: 2,
      });
      M.forEach((m, j) => {
        const key = m.RollNo ?? -1;
        const b = ((key % N) + N) % N;
        let found = false;
        for (const i of buckets[b]) {
          comparisons++;
          if (S[i].RollNo === key) {
            found = true;
            matchedLeft.add(i);
            matchedRight.add(j);
            result.push(row(S[i], m));
            push(`Mark for roll ${key} → rack ${b} → matches ${S[i].Name}.`, {
              left: i,
              right: j,
              outcome: "match",
              phase: "probe",
              bucket: b,
              buckets: buckets.map((x) => x.slice()),
              sqlLine: 2,
              engineLine: 5,
            });
          }
        }
        if (!found)
          push(`Mark for roll ${key} → rack ${b}: no student with that roll.`, {
            right: j,
            outcome: "miss",
            phase: "probe",
            bucket: b,
            buckets: buckets.map((x) => x.slice()),
            sqlLine: 2,
            engineLine: 4,
          });
      });
      push(
        `Done: ${comparisons} comparisons, each input read once. The build side must fit in the query's memory grant; if it doesn't, SQL Server spills it to tempdb.`,
        { outcome: "done", buckets: buckets.map((x) => x.slice()), sqlLine: 0 },
      );
      break;
    }
  }
  return frames;
}

/** Scene presets: each ▶ on the JOINs page plays one mode. */
export const JOIN_PRESETS: Record<Mode, { title: string; group: "Which rows" | "How SQL Server finds them" }> = {
  inner: { title: "INNER JOIN", group: "Which rows" },
  left: { title: "LEFT JOIN", group: "Which rows" },
  right: { title: "RIGHT JOIN", group: "Which rows" },
  full: { title: "FULL JOIN", group: "Which rows" },
  cross: { title: "CROSS JOIN", group: "Which rows" },
  exists: { title: "EXISTS", group: "Which rows" },
  notExists: { title: "NOT EXISTS", group: "Which rows" },
  nestedLoops: { title: "Nested Loops", group: "How SQL Server finds them" },
  nestedLoopsIndex: { title: "Nested Loops + seek", group: "How SQL Server finds them" },
  merge: { title: "Merge Join", group: "How SQL Server finds them" },
  hash: { title: "Hash Match", group: "How SQL Server finds them" },
};

/** Final rows of a mode, for comparing with what SQL Server returned. */
export function finalRows(mode: Mode) {
  const frames = simulate(mode);
  return frames[frames.length - 1].result;
}
