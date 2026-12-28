"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { Draft, Exercise } from "./model";
import { kit, sameOutput, sqlSetups } from "./practice-kit";

export function Judge({
  debugCase,
  index,
  ex,
  draft,
  patch,
}: {
  debugCase: (i: number) => void;
  index: number;
  ex: Exercise;
  draft: Draft;
  patch: (fields: Partial<Draft>) => void;
}) {
  const [busy, status] = useState("");
  const [error, fail] = useState("");
  const [outputs, display] = useState<string[]>();
  const stop = useRef<() => void>(() => {});
  const latest = useRef(patch);
  useLayoutEffect(() => {
    latest.current = patch;
  });
  useLayoutEffect(() => () => stop.current(), []);
  const results = outputs ?? draft.verdict ?? [];
  const passed = results.map((out, i) =>
    sameOutput(index, out, ex.cases[i][1]),
  );
  function start(count: number) {
    fail("");
    display([]);
    const worker = new Worker("/judge.mjs?v=2", { type: "module" });
    status(
      index < 21 ? "Preparing .NET (15 MB on first run)…" : "Preparing SQLite…",
    );
    let closed = false;
    let timer = setTimeout(
      () => finish("Runner took too long to load. Check your connection."),
      90000,
    );
    function finish(message = "") {
      closed = true;
      clearTimeout(timer);
      worker.terminate();
      status("");
      fail(message);
    }
    stop.current = () => finish();
    const values: string[] = [];
    worker.onerror = (e) =>
      finish(e.message || "Worker failed. Refresh and try a recent browser.");
    worker.onmessage = ({ data }) => {
      if (closed) return;
      if (data.error) return finish(data.error);
      if (data.progress) {
        status(data.progress);
        clearTimeout(timer);
        timer = setTimeout(
          () => finish("Time limit exceeded. Check loops and recursion."),
          data.progress.startsWith("Running") ? 8000 : 45000,
        );
        return;
      }
      if (typeof data.actual !== "string") return;
      values.push(data.actual);
      display([...values]);
      if (values.length === count) {
        finish();
        if (count === 6) {
          const solved = values.every((out, i) =>
            sameOutput(index, out, ex.cases[i][1]),
          );
          latest.current({
            solved,
            reviewed: !solved,
            attempts: draft.attempts + 1,
            verdict: values,
          });
        }
      }
    };
    worker.postMessage({
      index,
      count,
      source: index < 21 ? kit(index, ex, draft.code, true) : draft.code,
      setups: index >= 21 ? sqlSetups(index, ex) : [],
    });
  }
  return (
    <section className="judge">
      <div className="line">
        <button
          disabled={!!busy || !draft.code.trim()}
          onClick={() => start(3)}
        >
          Run · 3 samples
        </button>
        <button
          className="primary"
          disabled={!!busy || !draft.code.trim()}
          onClick={() => start(6)}
        >
          Submit · 6 tests
        </button>
        {busy && <button onClick={() => stop.current()}>Stop</button>}
      </div>
      <p className="help">
        {index < 21
          ? "C# · Write the static Solve method shown above. Use only code you trust."
          : "SQLite · One SELECT or WITH query. # prefixes are optional. Dates use YYYY-MM-DD. Use LIMIT or window functions instead of TOP and APPLY. Download for SQL Server."}{" "}
        Runs in your browser. Submit saves your verdict.
      </p>
      <div role="status">
        {busy}
        {error && <pre className="wrong">{error}</pre>}
        {!!results.length && (
          <b>
            {results.length === 6
              ? passed.every(Boolean)
                ? "Accepted"
                : "Failed submission"
              : "Sample results"}{" "}
            · {passed.filter(Boolean).length}/{results.length} passed
          </b>
        )}
      </div>
      {results.map((value, i) => (
        <details key={i} open={!passed[i]}>
          <summary className={passed[i] ? "correct" : "wrong"}>
            {passed[i] ? "✓ Passed" : "× Failed"} · {i < 3 ? "Sample" : "Edge"}{" "}
            {1 + (i % 3)}
          </summary>
          <pre>
            Input {ex.cases[i][0]}
            {"\n"}Expected {ex.cases[i][1]}
            {"\n"}Actual {value}
          </pre>
          <button onClick={() => debugCase(i)}>Debug this case</button>
        </details>
      ))}
    </section>
  );
}
