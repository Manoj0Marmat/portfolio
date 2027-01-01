"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { JOIN_PRESETS, MARKS, simulate, STUDENTS, SUBJECTS, type JoinFrame, type Mode } from "@/lib/learn/sim/joins";
import { WarliPerson } from "../figures/Warli";
import { Controls } from "../player/Controls";
import { usePlayer } from "../player/usePlayer";

const PLAN: Partial<Record<Mode, { op: string; outer: string; inner: string }>> = {
  nestedLoops: { op: "Nested Loops (Inner Join)", outer: "Students · Clustered Index Scan", inner: "Marks · Table Scan" },
  nestedLoopsIndex: { op: "Nested Loops (Inner Join)", outer: "Students · Clustered Index Scan", inner: "Marks · Index Seek (IX_Marks_RollNo)" },
  merge: { op: "Merge Join (Inner Join)", outer: "Students · Clustered Index Scan (ordered)", inner: "Marks · Index Scan (ordered)" },
  hash: { op: "Hash Match (Inner Join)", outer: "Students · build input", inner: "Marks · probe input" },
};

function Register({
  title,
  head,
  rows,
  current,
  matched,
  pointer,
}: {
  title: string;
  head: string[];
  rows: (string | number | null)[][];
  current?: number;
  matched: number[];
  pointer?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1 font-mono text-xs uppercase tracking-widest text-muted">{title}</p>
      <div className="scroll-x rounded-lg border border-white/15" data-lenis-prevent>
        <table className="w-full min-w-max text-left font-mono text-xs">
          <thead>
            <tr className="text-muted">
              {pointer ? <th className="w-5" aria-hidden /> : null}
              {head.map((h) => (
                <th key={h} scope="col" className="border-b border-white/15 px-2 py-1.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const on = current === i;
              const hit = matched.includes(i);
              return (
                <tr
                  key={i}
                  className="border-b border-white/5 transition-colors last:border-0"
                  style={{
                    background: on ? "var(--k-accent-soft)" : hit ? "color-mix(in srgb, var(--k-good) 10%, transparent)" : undefined,
                    boxShadow: on ? "inset 3px 0 0 var(--accent)" : undefined,
                  }}
                >
                  {pointer ? <td className="pl-1 text-accent" aria-hidden>{on ? "▸" : ""}</td> : null}
                  {r.map((v, j) => (
                    <td key={j} className={`px-2 py-1 ${v === null ? "italic text-muted" : ""}`}>
                      {v === null ? "NULL" : v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Racks({ frame }: { frame: JoinFrame }) {
  if (!frame.buckets) return null;
  return (
    <div>
      <p className="mb-1 font-mono text-xs uppercase tracking-widest text-muted">Hash table in memory · rack = RollNo % 3</p>
      <div className="grid grid-cols-3 gap-2">
        {frame.buckets.map((b, n) => (
          <div key={n} className={`rack min-h-0 ${frame.bucket === n ? "on" : ""}`}>
            <span className="rack-label">rack {n}</span>
            <AnimatePresence initial={false}>
              {b.map((i) => (
                <motion.span
                  key={i}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`pair ${frame.left === i ? "on" : ""}`}
                >
                  <span className="token">{STUDENTS[i].RollNo}</span>
                  <span className="text-muted">{STUDENTS[i].Name}</span>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

const FIRST_MODE: Mode = "left";
const FIRST_FRAMES = simulate(FIRST_MODE).length;

export function RegistersStage() {
  const [mode, setMode] = useState<Mode>(FIRST_MODE);
  const frames = useMemo(() => simulate(mode), [mode]);
  // At rest: the finished LEFT JOIN, NULL row included. Play restarts it.
  const p = usePlayer(frames.length, 1100, FIRST_FRAMES - 1);
  const { jump } = p;

  const choose = useCallback(
    (m: Mode, autoplay: boolean) => {
      setMode(m);
      jump(0, autoplay);
    },
    [jump],
  );

  useEffect(() => {
    const onDemo = (e: Event) => {
      const m = (e as CustomEvent<string>).detail as Mode;
      if (m in JOIN_PRESETS) choose(m, true);
    };
    window.addEventListener("learn:demo", onDemo);
    return () => window.removeEventListener("learn:demo", onDemo);
  }, [choose]);

  const frame = frames[p.index];
  const plan = PLAN[mode];
  const cross = mode === "cross";
  const groups = ["Which rows", "How SQL Server finds them"] as const;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="space-y-4 outline-none"
        tabIndex={0}
        onKeyDown={p.onKeyDown}
        aria-label="Join animation. Space plays or pauses, arrow keys step."
        data-learn-quiet
      >
        {groups.map((g) => (
          <div key={g} role="group" aria-label={g} className="flex flex-wrap items-center gap-2">
            <span className="w-full font-mono text-xs uppercase tracking-widest text-muted sm:w-auto sm:min-w-44">{g}</span>
            {(Object.keys(JOIN_PRESETS) as Mode[])
              .filter((m) => JOIN_PRESETS[m].group === g)
              .map((m) => (
                <button
                  key={m}
                  type="button"
                  className="ctrl min-h-9 font-mono text-xs"
                  aria-pressed={mode === m}
                  onClick={() => choose(m, false)}
                >
                  {JOIN_PRESETS[m].title}
                </button>
              ))}
          </div>
        ))}

        <div className="stage space-y-4 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <WarliPerson height={34} pose="point" className="text-foreground" title="The office clerk" />
            <span className="chip font-mono text-xs">
              comparisons <strong className="tabular-nums text-accent">{frame.comparisons}</strong>
            </span>
            {frame.innerScans ? (
              <span className="chip font-mono text-xs">
                inner scans <strong className="tabular-nums text-accent">{frame.innerScans}</strong>
              </span>
            ) : null}
            <span className="chip font-mono text-xs">
              result rows <strong className="tabular-nums text-accent">{frame.result.length}</strong>
            </span>
            {frame.phase ? <span className="chip ml-auto font-mono text-xs uppercase">{frame.phase}</span> : null}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Register
              title="Admission register · Students"
              head={["RollNo", "Name", "City"]}
              rows={STUDENTS.map((s) => [s.RollNo, s.Name, s.City])}
              current={frame.left}
              matched={frame.matchedLeft}
              pointer={mode === "merge"}
            />
            {cross ? (
              <Register title="Subjects" head={["Subject"]} rows={SUBJECTS.map((s) => [s])} matched={[]} />
            ) : (
              <Register
                title="Marks register · Marks"
                head={["RollNo", "Subject", "Score"]}
                rows={MARKS.map((m) => [m.RollNo, m.Subject, m.Score])}
                current={frame.right}
                matched={frame.matchedRight}
                pointer={mode === "merge"}
              />
            )}
          </div>
          <Racks frame={frame} />
        </div>

        <p className="caption" data-outcome={frame.outcome === "match" ? "found" : frame.outcome === "null" ? "missing" : frame.outcome === "done" ? "added" : undefined} aria-live="polite">
          {frame.caption}
        </p>
        <Controls p={p} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Register
            title={`Result · ${frame.result.length} row${frame.result.length === 1 ? "" : "s"} so far`}
            head={frame.columns}
            rows={frame.result}
            matched={[]}
            current={frame.result.length - 1}
          />
          <div className="panel space-y-2 p-3 text-sm">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Computer view</p>
            {plan ? (
              <>
                <pre className="code text-xs" data-lenis-prevent>{`SELECT
└─ ${plan.op}
   ├─ ${plan.outer}
   └─ ${plan.inner}`}</pre>
                <p className="font-mono text-xs text-muted">
                  STATISTICS IO, as this model counts it: Table &apos;Marks&apos;. Scan count {frame.innerScans}.
                </p>
                <p className="text-xs text-muted">
                  A model of the plan shape, not a captured plan. Run the query with the matching OPTION hint to see SQL Server&apos;s own.
                </p>
              </>
            ) : (
              <p className="leading-6 text-muted">
                Students kept: <strong className="text-foreground">{new Set(frame.result.map((r) => r[0]).filter((v) => v !== null)).size}</strong> of {STUDENTS.length}
                {!frame.columns.includes("MarkRoll") ? null : (
                  <>
                    {" "}· Marks kept:{" "}
                    <strong className="text-foreground">{frame.result.filter((r) => r[2] !== null && r[2] !== undefined).length}</strong> of {MARKS.length}
                  </>
                )}
                . The same logical result can come from any of the algorithms below; switch to them to see the cost.
              </p>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
