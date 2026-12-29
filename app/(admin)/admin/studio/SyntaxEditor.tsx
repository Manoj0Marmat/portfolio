"use client";
import { useEffect, useRef, useState } from "react";
import type { Lesson } from "./lessons";
import dynamic from "next/dynamic";
import { nativeLesson, renderSets } from "./sqlServer";
import { runAzure } from "./runAzure";
import { practice } from "./syntaxPractice";

const CodePad = dynamic(() => import("./CodePad"), {
  ssr: false,
  loading: () => <p>Loading editor…</p>,
});
type Draft = {
  azureExample?: string;
  azureTask?: string;
  example?: string;
  task?: string;
  input?: string;
};
type Result = { output: string; error?: boolean; matched?: boolean };
export function SyntaxEditor({
  azure = false,
  card,
  draft,
  edit,
}: {
  azure?: boolean;
  card?: Lesson;
  draft: Draft;
  edit: (next: Draft) => void;
}) {
  const [mode, switchMode] = useState<"example" | "task">("example");
  const [version, refresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, show] = useState<Result>();
  const cancel = useRef(() => {});
  const lesson = card
    ? azure
      ? nativeLesson(card)
      : practice(card)
    : {
        code: azure
          ? "CREATE TABLE #Orders (Id int, Amount decimal(12,2));\nINSERT INTO #Orders VALUES (1, 45), (2, 80);\nSELECT TOP (1) * FROM #Orders ORDER BY Amount DESC;"
          : "CREATE TABLE Orders (Id INTEGER, Amount REAL);\nINSERT INTO Orders VALUES (1, 45), (2, 80);\nSELECT * FROM Orders ORDER BY Amount DESC LIMIT 1;",
        setup: "",
        task: "",
        target: "",
        adapted: false,
      };
  const sql = !card || card.id.startsWith("sql-");
  const field =
    azure && card ? (mode === "example" ? "azureExample" : "azureTask") : mode;
  const code = draft[field] ?? lesson.code;
  const task = mode === "task";
  useEffect(() => () => cancel.current(), []);
  function update(changes: Draft) {
    show(undefined);
    edit({ ...draft, ...changes });
  }
  function run() {
    if (busy || !code.trim()) return;
    setBusy(true);
    show(undefined);
    let worker: Worker | undefined;
    const abort = new AbortController();
    let done = false;
    const timer = setTimeout(
      () =>
        finish({
          error: true,
          output: "Time limit reached. Check your loop or connection.",
        }),
      sql && !azure ? 15000 : 60000,
    );
    cancel.current = () => {
      done = true;
      clearTimeout(timer);
      abort.abort();
      worker?.terminate();
    };
    function finish(value: Result) {
      if (done) return;
      cancel.current();
      setBusy(false);
      show(value);
    }
    if (azure) {
      runAzure(code, [lesson.setup], abort.signal)
        .then(([sets]) => {
          const { output, values } = renderSets(sets);
          const actual =
            values.length === 1
              ? values[0].join("\n").replaceAll("   |   ", " | ")
              : undefined;
          finish({
            output,
            matched: task ? actual === lesson.target : undefined,
          });
        })
        .catch((err) => finish({ error: true, output: String(err) }));
      return;
    }
    try {
      worker = new Worker("/devquest-lab.mjs", { type: "module" });
      worker.onerror = (e) =>
        finish({
          error: true,
          output:
            e.message || "Runner failed to load. Retry with a connection.",
        });
      worker.onmessage = ({ data }) => {
        if (data.error) {
          finish({ error: true, output: data.error });
          return;
        }
        const actual = sql
          ? data.values?.length === 1
            ? data.values[0].join("\n").replaceAll("   |   ", " | ")
            : undefined
          : data.output.replaceAll("\r\n", "\n").replace(/\n$/, "");
        finish({
          output: data.output,
          matched: task ? actual === lesson.target : undefined,
        });
      };
      worker.postMessage({
        code: lesson.setup ? lesson.setup + "\n" + code : code,
        input: draft.input ?? "",
        lang: sql ? "sql" : "cs",
      });
    } catch (e) {
      finish({ error: true, output: String(e) });
    }
  }
  return (
    <section className="syntaxLab" aria-label="Syntax practice editor">
      <div className="spread">
        <h3>Try it</h3>
        <div className="line">
          {card &&
            (["example", "task"] as const).map((m) => (
              <button
                key={m}
                disabled={busy}
                aria-pressed={mode === m}
                onClick={() => {
                  if (mode !== m) {
                    switchMode(m);
                    show(undefined);
                  }
                }}
              >
                {m === "example" ? "Example" : "Practice task"}
              </button>
            ))}
        </div>
      </div>
      <p>
        {azure
          ? "Azure SQL · One batch per run. No GO separators. Results are limited to 200 rows per set."
          : sql
            ? (lesson.adapted
                ? "SQLite adaptation of the SQL Server syntax above."
                : "SQLite sandbox · SQL Server behavior can differ.") +
              " Each run starts fresh."
            : "C# · Edit the statements and print values with Console.WriteLine."}
      </p>
      {lesson.setup && (
        <details>
          <summary>Sample tables and rows</summary>
          <pre>{lesson.setup}</pre>
        </details>
      )}
      {task && (
        <div className="lessonResult">
          <p>{lesson.task}</p>
          <small>Target output{sql ? " · values in row order" : ""}</small>
          <pre>{lesson.target}</pre>
        </div>
      )}
      <div
        inert={busy}
        onKeyDownCapture={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            event.stopPropagation();
            run();
          }
        }}
      >
        <CodePad
          key={mode + version}
          azure={azure}
          sandbox
          value={code}
          isSql={sql}
          onEdit={(value) => update({ [field]: value })}
        />
      </div>
      {!sql && (
        <details>
          <summary>Input for Console.ReadLine()</summary>
          <textarea
            aria-label="Console input"
            rows={3}
            readOnly={busy}
            maxLength={1000}
            value={draft.input ?? ""}
            onChange={(e) => update({ input: e.target.value })}
          />
        </details>
      )}
      <div className="line">
        {busy ? (
          <button
            onClick={() => {
              cancel.current();
              setBusy(false);
              show({ output: "Stopped." });
            }}
          >
            Stop
          </button>
        ) : (
          <button className="primary" disabled={!code.trim()} onClick={run}>
            {task ? "Run & check" : "Run code"}
          </button>
        )}
        <button
          disabled={busy || code === lesson.code}
          onClick={() => {
            refresh(version + 1);
            update({ [field]: undefined });
          }}
        >
          Reset code
        </button>
        <button
          disabled={busy || !code}
          onClick={() => {
            refresh(version + 1);
            update({ [field]: "" });
          }}
        >
          Clear
        </button>
      </div>
      <div role="status" aria-live="polite">
        <small>
          {busy
            ? "Running…"
            : result?.error
              ? "Error"
              : result?.matched === true
                ? "Output matches the target"
                : result?.matched === false
                  ? "Output differs from the target"
                  : "Output"}
        </small>
        {result ? (
          <pre>{result.output}</pre>
        ) : (
          !busy && (
            <p>Run to see the result here. Ctrl or ⌘ + Enter also runs code.</p>
          )
        )}
      </div>
    </section>
  );
}
