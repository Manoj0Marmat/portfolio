"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DebugSettings, Draft, Exercise } from "./model";
import { kit, sqlSetups, sameOutput } from "./practice-kit";
import { advance, validate, type Step } from "./debug-tools";

type Result = {
  steps: Step[];
  actual: string;
  console?: string;
  plan?: Record<string, unknown>;
};
const empty: Step[] = [];
type Props = {
  jump: number;
  index: number;
  ex: Exercise;
  draft: Draft;
  initial: number;
  patch: (fields: Partial<Draft>) => void;
};
function valueText(value: unknown) {
  return JSON.stringify(value) ?? "—";
}
function brief(value: unknown) {
  const s = valueText(value);
  return s.length > 60 ? s.slice(0, 57) + "…" : s;
}
function Cells({
  value,
  prior,
  vars,
}: {
  value: unknown;
  prior?: unknown;
  vars: Record<string, unknown>;
}) {
  if (
    typeof value === "string" &&
    value.length > 1 &&
    value.length <= 40 &&
    !value.startsWith("<")
  )
    return (
      <Cells
        value={Array.from(value)}
        prior={typeof prior === "string" ? Array.from(prior) : []}
        vars={vars}
      />
    );
  if (value === null || typeof value !== "object")
    return <code>{valueText(value)}</code>;
  const seq = Array.isArray(value);
  const old =
    prior && typeof prior === "object"
      ? (prior as Record<string, unknown>)
      : {};
  return (
    <div className="cells">
      {Object.entries(value).map(([key, x]) => {
        const pointers = seq
          ? Object.entries(vars)
              .filter(
                ([k, v]) =>
                  /^(i|j|k|l|r|left|right|mid|lo|hi|start|end|slow|fast)$/i.test(
                    k,
                  ) && v === +key,
              )
              .map(([k]) => k)
          : [];
        return (
          <div
            key={key}
            className={valueText(x) !== valueText(old[key]) ? "changed" : ""}
          >
            <small>
              {key}
              {pointers.length ? " ↑ " + pointers.join(",") : ""}
            </small>
            {x !== null && typeof x === "object" ? (
              <Cells value={x} prior={old[key]} vars={{}} />
            ) : (
              <code>{valueText(x)}</code>
            )}
          </div>
        );
      })}
      {!Object.keys(value).length && <code>{seq ? "[]" : "{}"}</code>}
    </div>
  );
}
function Table({ vars }: { vars: Record<string, unknown> }) {
  const { columns, rows, truncated } = vars as {
    columns: string[];
    rows: unknown[][];
    truncated: boolean;
  };
  if (!rows) return <pre>{String(vars.unavailable)}</pre>;
  return (
    <div className="sqlRows">
      <table>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => (
                <td key={j}>{x === null ? "NULL" : String(x)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <small>
        {rows.length}
        {truncated ? "+" : ""} rows · up to 50 displayed
      </small>
    </div>
  );
}
export default function Debugger({
  jump,
  index,
  ex,
  draft,
  patch,
  initial,
}: Props) {
  const sql = index >= 21;
  const cfg: DebugSettings = draft.debug ?? {
    selected: initial,
    input: "",
    expected: "",
    breaks: [],
    watches: "",
    notes: [],
    checkpoint: 0,
  };
  const save = (fields: Partial<DebugSettings>) =>
    patch({ debug: { ...cfg, ...fields } });
  const latest = useRef(save);
  useLayoutEffect(() => {
    latest.current = save;
  });
  const [result, setResult] = useState<Result>();
  const [pos, seek] = useState(0);
  const [playing, play] = useState(false);
  const [speed, pace] = useState(800);
  const [busy, status] = useState("");
  const [error, fail] = useState("");
  const [scratch, copy] = useState<string | null>(null);
  const [file, view] = useState(0);
  const [memo, write] = useState("");
  const [category, tag] = useState("Logic");
  const stop = useRef(() => {});
  const board = useRef<HTMLElement>(null);
  const active = useRef<HTMLButtonElement>(null);
  const custom = cfg.selected === 6;
  const [input, expected] = custom
    ? [cfg.input, cfg.expected]
    : ex.cases[cfg.selected];
  const steps = result?.steps ?? empty;
  const [line, stack, vars, range] = steps[pos] ?? [0, [], {}];
  const prior = steps[pos - 1]?.[2] ?? {};
  const end = steps.length - 1;
  const valid =
    result && expected.trim()
      ? sameOutput(index, result.actual, expected)
      : null;
  const pinned = cfg.watches.split(/[,\s]+/).filter(Boolean);
  const names = [...new Set([...pinned, ...Object.keys(vars)])];
  useEffect(() => {
    if (jump && !document.activeElement?.closest(".cm-editor"))
      board.current?.scrollIntoView({ block: "start" });
    return () => stop.current();
  }, [jump]);
  useEffect(() => {
    const el = active.current;
    if (el?.parentElement)
      el.parentElement.scrollTop =
        el.offsetTop - el.parentElement.clientHeight * 0.38;
    if (el?.parentElement && sql) {
      const mark = el.querySelector("mark");
      if (mark)
        el.parentElement.scrollLeft = Math.max(
          0,
          mark.offsetLeft - el.parentElement.clientWidth * 0.2,
        );
    }
  }, [line, file, range, sql]);
  useEffect(() => {
    if (!playing || pos >= end) return;
    const timer = setTimeout(() => {
      seek(pos + 1);
      if (pos + 1 === end || cfg.breaks.includes(steps[pos + 1][0]))
        play(false);
    }, speed);
    return () => clearTimeout(timer);
  }, [playing, pos, end, speed, cfg.breaks, steps]);
  function change(fields: Partial<DebugSettings>) {
    stop.current();
    play(false);
    setResult(undefined);
    seek(0);
    fail("");
    view(0);
    save({ ...fields, checkpoint: 0 });
  }
  function go(n: number) {
    play(false);
    seek(Math.max(0, Math.min(end, n)));
    view(0);
  }
  function program() {
    validate(input, expected);
    const one = { ...ex, cases: [[input, expected, ""]] as Exercise["cases"] };
    return sql ? sqlSetups(index, one)[0] : kit(index, one, draft.code, true);
  }
  function run(resume = false) {
    stop.current();
    play(false);
    setResult(undefined);
    seek(0);
    fail("");
    view(0);
    try {
      const source = program();
      const worker = new Worker("/judge.mjs?v=debug5", { type: "module" });
      let closed = false;
      status("Loading runner…");
      let timer = setTimeout(
        () => finish("Runner timed out. Check your connection."),
        90000,
      );
      function finish(message = "") {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        worker.terminate();
        status("");
        fail(message);
      }
      stop.current = () => finish();
      worker.onerror = (e) =>
        finish(
          e.message || "Could not load the runner. Refresh and try again.",
        );
      worker.onmessage = ({ data }) => {
        if (closed) return;
        if (data.error) return finish(data.error);
        if (data.progress) {
          status(data.progress);
          clearTimeout(timer);
          timer = setTimeout(
            () =>
              finish("Time limit reached. Check loops or use a smaller case."),
            data.progress.startsWith("Running") ? 10000 : 60000,
          );
          return;
        }
        if (!Array.isArray(data.steps))
          return finish("Unexpected runner response.");
        setResult(data);
        if (resume)
          seek(
            Math.max(0, Math.min(cfg.checkpoint - 1, data.steps.length - 1)),
          );
        if (
          (expected.trim() && !sameOutput(index, data.actual, expected)) ||
          data.actual.startsWith("Error:")
        )
          latest.current({
            failure: {
              input: input.slice(0, 4096),
              expected: expected.slice(0, 1024),
              actual: data.actual.slice(0, 512),
            },
          });
        finish();
      };
      worker.postMessage({
        debug: true,
        index,
        source: sql ? draft.code : source,
        setups: sql ? [source] : [],
      });
    } catch (e) {
      stop.current();
      fail("Check the argument format against a sample. " + String(e));
    }
  }
  const files = sql
    ? ["Solution.sql", "Setup.sql", "TestCases.json", "Execution.log"]
    : [
        "Solution.cs",
        "Program.cs",
        "Helpers.cs",
        "TestCases.json",
        "Execution.log",
      ];
  function contents() {
    try {
      if (files[file] === "Execution.log")
        return (
          (result?.console ?? "") +
          "\n" +
          steps
            .map(
              ([n, s, v], i) =>
                i +
                1 +
                " · " +
                s.join(" → ") +
                (n ? " · L" + n : "") +
                " " +
                valueText(v),
            )
            .join("\n")
        );
      if (files[file] === "TestCases.json")
        return JSON.stringify(
          ex.cases.map(([args, out]) => ({
            args: JSON.parse("[" + args + "]"),
            expected: JSON.parse(out),
          })),
          null,
          2,
        );
      const generated = program();
      return file === 2 ? generated.split("#line 1")[0] : generated;
    } catch (e) {
      return String(e);
    }
  }
  return (
    <section ref={board} className="debugLab">
      <div className="spread">
        <h3>Debug · {sql ? "SQLite" : "C#"}</h3>
        <small>Private practice · no submission</small>
      </div>
      <button
        onClick={() =>
          board.current?.parentElement
            ?.querySelector(".pad")
            ?.scrollIntoView({ block: "start" })
        }
      >
        ↑ Edit solution
      </button>
      <div className="line">
        {[...ex.cases, []].map((_, i) => (
          <button
            key={i}
            disabled={!!busy}
            aria-pressed={cfg.selected === i}
            onClick={() => change({ selected: i })}
          >
            {i === 6 ? "Custom" : (i < 3 ? "Sample " : "Edge ") + ((i % 3) + 1)}
          </button>
        ))}
      </div>
      {custom ? (
        <>
          <label>
            Arguments · use the same format as a sample
            <textarea
              rows={2}
              value={input}
              maxLength={4096}
              placeholder={ex.cases[0][0]}
              onChange={(e) => change({ input: e.target.value })}
            />
          </label>
          <label>
            Expected JSON · optional
            <input
              value={expected}
              maxLength={1024}
              onChange={(e) => change({ expected: e.target.value })}
            />
          </label>
          <button
            onClick={() =>
              change({
                input: ex.cases[initial][0],
                expected: ex.cases[initial][1],
              })
            }
          >
            Copy selected example
          </button>
        </>
      ) : (
        <pre>
          Input {input}
          {"\n"}Expect {expected}
        </pre>
      )}
      <div className="line">
        <button
          className="primary"
          disabled={!!busy || !draft.code.trim()}
          onClick={() => run()}
        >
          Debug case
        </button>
        {!!cfg.checkpoint && (
          <button
            disabled={!!busy || !draft.code.trim()}
            onClick={() => run(true)}
          >
            Resume step {cfg.checkpoint}
          </button>
        )}
        {busy && <button onClick={() => stop.current()}>Stop</button>}
        <span role="status">
          {busy ||
            (!draft.code.trim() ? "Write a solution in the editor above." : "")}
        </span>
      </div>
      {error && (
        <pre role="alert" className="wrong">
          {error}
        </pre>
      )}
      {result && (
        <>
          <b
            className={
              valid === false || result.actual.startsWith("Error:")
                ? "wrong"
                : "correct"
            }
          >
            {valid === null ? "Output" : valid ? "Passed" : "Failed"}
          </b>
          <pre>
            Actual {result.actual}
            {result.console ? "\nConsole\n" + result.console : ""}
          </pre>
        </>
      )}
      {steps.length > 0 && (
        <div className="transport">
          <div className="spread">
            <b>
              Step {pos + 1} / {steps.length} {line ? " · Line " + line : ""}
            </b>
            <button onClick={() => save({ checkpoint: pos + 1 })}>
              Save checkpoint
            </button>
          </div>
          <input
            type="range"
            aria-label="Execution history"
            min={0}
            max={end}
            value={pos}
            onChange={(e) => go(+e.target.value)}
          />
          <div className="line">
            <button onClick={() => go(0)}>Restart</button>
            <button disabled={!pos} onClick={() => go(pos - 1)}>
              Previous
            </button>
            <button disabled={pos === end} onClick={() => go(pos + 1)}>
              {sql ? "Next" : "Step into"}
            </button>
            {!sql &&
              (["over", "out", "continue"] as const).map((a) => (
                <button
                  key={a}
                  disabled={pos === end}
                  onClick={() => go(advance(steps, pos, a, cfg.breaks))}
                >
                  {a === "continue" ? "Continue" : "Step " + a}
                </button>
              ))}
            <button
              disabled={pos === end}
              onClick={() => {
                view(0);
                play(!playing);
              }}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => pace(+e.target.value)}
            >
              <option value="1600">0.5×</option>
              <option value="800">1×</option>
              <option value="400">2×</option>
              <option value="160">5×</option>
            </select>
          </div>
        </div>
      )}
      <div className="line">
        {files.map((f, i) => (
          <button
            key={f}
            aria-pressed={file === i}
            onClick={() => {
              play(false);
              view(i);
            }}
          >
            {f}
          </button>
        ))}
      </div>
      {file !== 0 && (
        <button onClick={() => copy(contents())}>Copy to scratchpad</button>
      )}
      {scratch !== null && (
        <div>
          <label>
            Local scratchpad · temporary, not executed
            <textarea
              rows={8}
              value={scratch}
              onChange={(e) => copy(e.target.value)}
            />
          </label>
          <button onClick={() => copy(null)}>Close scratchpad</button>
        </div>
      )}
      {sql && range && (
        <div className="sqlFocus" aria-live={playing ? "off" : "polite"}>
          <strong>
            {stack[0]} · Line {line}
          </strong>
          {range.total > 1 && (
            <small>
              {" "}
              · {range.part}/{range.total} lines · shared preview
            </small>
          )}
          <p>{range.why}</p>
        </div>
      )}
      <div className="inspectGrid">
        <div>
          {file ? (
            <pre className="fileView">{contents()}</pre>
          ) : (
            <div className={sql ? "traceCode sqlSource" : "traceCode"}>
              {draft.code.split("\n").map((text, i) => (
                <button
                  key={i}
                  ref={line === i + 1 ? active : null}
                  className={line === i + 1 ? "current" : ""}
                  aria-pressed={cfg.breaks.includes(i + 1)}
                  disabled={sql && !steps.some((step) => step[0] === i + 1)}
                  aria-current={line === i + 1 ? "step" : undefined}
                  onClick={() => {
                    if (sql) {
                      const next = steps.findIndex(
                        (step, j) => step[0] === i + 1 && j > pos,
                      );
                      go(
                        next >= 0
                          ? next
                          : steps.findIndex((step) => step[0] === i + 1),
                      );
                      return;
                    }
                    save({
                      breaks: cfg.breaks.includes(i + 1)
                        ? cfg.breaks.filter((b) => b !== i + 1)
                        : [...cfg.breaks, i + 1].slice(-100),
                    });
                  }}
                >
                  <span>
                    {cfg.breaks.includes(i + 1) ? "● " : ""}
                    {i + 1}
                  </span>
                  {sql && range && line === i + 1 ? (
                    <>
                      {text.slice(0, range.from)}
                      <mark>{text.slice(range.from, range.to)}</mark>
                      {text.slice(range.to)}
                    </>
                  ) : (
                    text || " "
                  )}
                </button>
              ))}
            </div>
          )}
          <small>
            {sql
              ? "Tap a line to jump to it. Tap again to cycle through clauses on that line. This is logical SQL order. SQLite may execute a different plan."
              : "Tap a line to toggle a replay breakpoint. Steps show values before each recorded statement. Method bodies need braces. Expressions and lambdas may run as one step."}
          </small>
          {!sql && cfg.breaks.length > 0 && (
            <div>
              Breakpoints · {cfg.breaks.join(", ")}{" "}
              <button onClick={() => save({ breaks: [] })}>Clear</button>
            </div>
          )}
        </div>
        <aside>
          {sql ? (
            steps.length > 0 && (
              <>
                <h3>{stack[0]}</h3>
                <Table vars={vars} />
              </>
            )
          ) : (
            <>
              {pos > 0 && (
                <div className="delta">
                  <small>Since line {steps[pos - 1][0]}</small>
                  {Object.keys(vars)
                    .filter((k) => valueText(vars[k]) !== valueText(prior[k]))
                    .map((k) => (
                      <p key={k}>
                        {k} · {brief(prior[k])} → {brief(vars[k])}
                      </p>
                    ))}
                  {steps[pos - 1][1].length !== stack.length && (
                    <p>
                      {stack.length > steps[pos - 1][1].length
                        ? "Entered"
                        : "Returned to"}{" "}
                      {stack.at(-1)}
                    </p>
                  )}
                </div>
              )}
              <small>Call stack</small>
              <p>{stack.join(" → ") || "Run a case to inspect values"}</p>
              <label>
                Watch variables
                <input
                  placeholder="i, target, map"
                  value={cfg.watches}
                  maxLength={256}
                  onChange={(e) => save({ watches: e.target.value })}
                />
              </label>
              {names.map((name) => (
                <div key={name} className="variable">
                  <b
                    className={
                      valueText(vars[name]) !== valueText(prior[name])
                        ? "correct"
                        : ""
                    }
                  >
                    {pinned.includes(name) ? "★ " : ""}
                    {name}
                  </b>
                  {Object.hasOwn(vars, name) ? (
                    <Cells value={vars[name]} prior={prior[name]} vars={vars} />
                  ) : (
                    <small>Out of scope</small>
                  )}
                </div>
              ))}
              <small>
                Mint marks changes. Large collections and deep trees are
                abbreviated. The trace stops at 1,500 steps or its size limit.
              </small>
            </>
          )}
        </aside>
      </div>
      {steps.length > 0 && (
        <div className="mobileStep">
          <button disabled={!pos} onClick={() => go(pos - 1)}>
            ← Back
          </button>
          <small>
            {pos + 1} / {steps.length}
          </small>
          <button disabled={pos === end} onClick={() => go(pos + 1)}>
            Next →
          </button>
        </div>
      )}
      {sql && result?.plan && (
        <details>
          <summary>SQLite query plan</summary>
          <Table vars={result.plan} />
        </details>
      )}
      {!!steps.length && (
        <details>
          <summary>Execution history · jump to a step</summary>
          <div className="historyList">
            {steps.map(([n, s], i) => (
              <button key={i} aria-pressed={i === pos} onClick={() => go(i)}>
                {i + 1} · {s.join(" → ")} {n ? " · L" + n : ""}
              </button>
            ))}
          </div>
        </details>
      )}
      {cfg.failure && (
        <details>
          <summary>Last failed debug input</summary>
          <pre>
            {cfg.failure.input}
            {"\n"}Expected {cfg.failure.expected}
            {"\n"}Actual {cfg.failure.actual}
          </pre>
          <button
            onClick={() =>
              change({
                selected: 6,
                input: cfg.failure!.input,
                expected: cfg.failure!.expected,
              })
            }
          >
            Retry as custom
          </button>
        </details>
      )}
      <details>
        <summary>Mistake notebook · {cfg.notes.length} / 12</summary>
        <div className="line">
          <select
            value={category}
            aria-label="Mistake category"
            onChange={(e) => tag(e.target.value)}
          >
            {[
              "Logic",
              "Boundary",
              "Duplicates",
              "Null handling",
              "Recursion",
              "Performance",
              "SQL joins",
              "Grouping",
              "Other",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <textarea
          aria-label="Lesson"
          maxLength={1200}
          value={memo}
          onChange={(e) => write(e.target.value)}
          placeholder="What went wrong? What will you check next time?"
        />
        <button
          disabled={!memo.trim() || cfg.notes.length >= 12}
          onClick={() => {
            save({
              notes: [
                {
                  category,
                  text: memo,
                  input: input.slice(0, 4096),
                  day: Date.now(),
                  stage: 0,
                },
                ...cfg.notes,
              ],
            });
            write("");
          }}
        >
          Save for review
        </button>
        <small> Review after 1, 7 and 30 days.</small>
        {cfg.notes.map((n, i) => (
          <article key={n.day}>
            <b>{n.category}</b> ·{" "}
            {n.stage === 3
              ? "Complete"
              : "Review " +
                new Date(
                  n.day + [1, 7, 30][n.stage] * 86400000,
                ).toLocaleDateString()}
            <p>{n.text}</p>
            <pre>{n.input}</pre>
            <button
              disabled={n.stage === 3}
              onClick={() =>
                save({
                  notes: cfg.notes.map((m, j) =>
                    j === i ? { ...m, stage: m.stage + 1 } : m,
                  ),
                })
              }
            >
              Reviewed
            </button>
            <button
              onClick={() => {
                if (confirm("Remove this note?"))
                  save({ notes: cfg.notes.filter((_, j) => i !== j) });
              }}
            >
              Remove
            </button>
          </article>
        ))}
      </details>
    </section>
  );
}
