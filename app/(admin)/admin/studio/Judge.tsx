"use client";
import { sqlPreview } from "./sqlPreview";
import { useLayoutEffect, useRef, useState } from "react";
import type { Draft, Exercise } from "./model";
import { runAzure } from "./runAzure";
import { judgeRows, renderSets } from "./sqlServer";
import { kit, sameOutput, sqlSetups } from "./practice-kit";

export function Judge({
  azure,
  selected,
  debugCase,
  index,
  ex,
  draft,
  patch,
}: {
  azure: boolean;
  selected: number;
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
  const [inspection, inspect] = useState("");
  async function native(count: number) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort("timeout"), 55000);
    stop.current = () => {
      controller.abort();
      clearTimeout(timeout);
      status("");
    };
    status(
      sqlPreview
        ? "Starting SQL Server and testing…"
        : "Checking free limit settings and running Azure SQL…",
    );
    try {
      const setups = sqlSetups(index, ex);
      const sets = await runAzure(
        draft.code,
        count === 1 ? [setups[selected]] : setups.slice(0, count),
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (count === 1) {
        inspect("Case " + (selected + 1) + "\n" + renderSets(sets[0]).output);
        return;
      }
      const values = sets.map((set) => judgeRows(index, set));
      display(values);
      if (count === 6) {
        const solved = values.every((value, i) =>
          sameOutput(index, value, ex.cases[i][1]),
        );
        latest.current({
          solved,
          reviewed: !solved,
          attempts: draft.attempts + 1,
          verdict: values,
        });
      }
    } catch (e) {
      if (!controller.signal.aborted) fail(String(e));
      else if (controller.signal.reason === "timeout") {
        fail("SQL execution timed out. Retry or switch to SQLite.");
        status("");
      }
    } finally {
      clearTimeout(timeout);
      if (!controller.signal.aborted) status("");
    }
  }
  function start(count: number) {
    fail("");
    display([]);
    inspect("");
    if (azure) {
      void native(count);
      return;
    }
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
        {azure && (
          <button
            disabled={!!busy || !draft.code.trim()}
            onClick={() => start(1)}
          >
            Inspect case {selected + 1}
          </button>
        )}
        {busy && <button onClick={() => stop.current()}>Stop</button>}
      </div>
      <p className="help">
        {azure ? (
          "T-SQL · Use the #tables shown above. Run one query per test. Submit saves your verdict."
        ) : (
          <>
            {index < 21
              ? "C# · Write the static Solve method shown above. Use only code you trust."
              : "SQLite · One SELECT or WITH query. # prefixes are optional. Dates use YYYY-MM-DD. Use LIMIT or window functions instead of TOP and APPLY. Download for SQL Server."}{" "}
            Runs in your browser. Submit saves your verdict.
          </>
        )}
      </p>
      <div role="status">
        {busy}
        {inspection && <pre>{inspection}</pre>}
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
          {!azure && (
            <button onClick={() => debugCase(i)}>Debug this case</button>
          )}
        </details>
      ))}
    </section>
  );
}
