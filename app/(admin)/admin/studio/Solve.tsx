"use client";
import { SqlChoice } from "./SqlChoice";
import { Judge } from "./Judge";
import { useState } from "react";
import dynamic from "next/dynamic";
import type { Props } from "./Studio";
import { download } from "./Studio";
import { contract, emptyDraft, kit, sameOutput } from "./practice-kit";
import type { Draft } from "./model";

const Debugger = dynamic(() => import("./Debugger"), { ssr: false });
const CodePad = dynamic(() => import("./CodePad"), {
  ssr: false,
  loading: () => <p>Loading editor…</p>,
});
type SolveProps = Props & { index: number };
export function Solve(props: SolveProps) {
  const azure = props.index >= 21 && props.s.sqlEngine === "azure";
  return (
    <>
      {props.index >= 21 && <SqlChoice {...props} />}
      <Workspace key={String(azure)} {...props} azure={azure} />
    </>
  );
}
function Workspace({
  s,
  update,
  lib,
  index,
  azure,
}: SolveProps & { azure: boolean }) {
  const ex = lib.exercises[index],
    sql = index >= 21;
  const slot = azure ? "azureDrafts" : "drafts";
  const draft = s[slot]?.[index] ?? emptyDraft();
  const [test, select] = useState(
    draft.debug && draft.debug.selected < 6 ? draft.debug.selected : 0,
  );
  const [jump, focusDebug] = useState(0);
  const [reveal, show] = useState(false);
  const [mode, setMode] = useState<"Interview" | "Debug" | "Learn">(
    !azure && draft.debug?.checkpoint ? "Debug" : "Interview",
  );
  const solutions = mode === "Learn";
  const debugging = mode === "Debug";
  const [epoch, reset] = useState(0);
  const [input, output, why] = ex.cases[test];
  const count = ex.cases.filter(([, out], i) =>
    sameOutput(index, draft.answers[i], out),
  ).length;
  function patch(fields: Partial<Draft>) {
    update({
      ...s,
      currentProblem: index,
      [slot]: {
        ...s[slot],
        [index]: { ...draft, ...fields, modified: Date.now() },
      },
    });
  }
  function replace(code: string) {
    if (
      draft.code.trim() &&
      !confirm(
        "Replace this attempt? Your current code will become the previous draft.",
      )
    )
      return;
    patch({
      ...emptyDraft(),
      debug: draft.debug && { ...draft.debug, checkpoint: 0, breaks: [] },
      verdict: undefined,
      code,
      attempts: draft.attempts,
      previous: draft.code || draft.previous,
    });
    reset(epoch + 1);
    select(0);
    show(false);
    setMode("Interview");
  }
  function file(tests: boolean) {
    const text = tests ? kit(index, ex, draft.code) : draft.code;
    download(
      new Blob([text], { type: "text/plain" }),
      "Exercise" +
        (index + 1) +
        (tests ? "Tests" : "") +
        (sql ? ".sql" : ".cs"),
    );
  }
  const signature = contract(index, ex);
  const attempted = draft.code.trim().length > 0;
  return (
    <>
      <div className="spread">
        <small>
          {sql ? "T-SQL" : "C#"} ·{" "}
          {draft.solved
            ? draft.verdict
              ? "Solved"
              : "Self-rated solved"
            : attempted
              ? "Draft in progress"
              : "Ready to try"}{" "}
          · {draft.attempts} attempts
        </small>
        <button onClick={() => replace("")}>Fresh attempt</button>
      </div>
      <div className="line" aria-label="Practice mode">
        {(["Interview", "Debug", "Learn"] as const)
          .filter((name) => !azure || name !== "Debug")
          .map((name) => (
            <button
              key={name}
              aria-pressed={name === mode}
              onClick={() => {
                setMode(name);
                if (name === "Debug") focusDebug(jump + 1);
              }}
            >
              {name}
            </button>
          ))}
      </div>
      <div id="practice-source" className="solveGrid">
        <div className="brief">
          <h3>Problem</h3>
          <p>{ex.prompt}</p>
          <p>{ex.legend}</p>
          <pre>{signature}</pre>
          <div className="spread">
            <h3>Test cases</h3>
            <span>{count}/6 predictions</span>
          </div>
          <div className="line">
            {ex.cases.map(([, out], i) => (
              <button
                key={i}
                aria-pressed={test === i}
                onClick={() => {
                  select(i);
                  if (debugging) focusDebug(jump + 1);
                  if (draft.debug)
                    patch({
                      debug: { ...draft.debug, selected: i, checkpoint: 0 },
                    });
                  show(false);
                }}
              >
                {i < 3 ? "Sample" : "Edge"} {(i % 3) + 1}
                {sameOutput(index, draft.answers[i], out) ? " ✓" : ""}
              </button>
            ))}
          </div>
          <pre>Input {input}</pre>
          <input
            aria-label="Predict the output"
            placeholder="Predict the output in JSON"
            maxLength={512}
            value={draft.answers[test]}
            onChange={(e) =>
              patch({
                answers: draft.answers.map((a, i) =>
                  i === test ? e.target.value : a,
                ),
              })
            }
          />
          <button onClick={() => show(!reveal)}>
            {reveal ? "Hide result" : "Check prediction"}
          </button>
          {reveal && (
            <div className="target">
              <b>
                {sameOutput(index, draft.answers[test], output)
                  ? "Correct prediction"
                  : "Expected output"}
              </b>
              <pre>{output}</pre>
              {why}
            </div>
          )}
        </div>
        <div className="workspace">
          <CodePad
            key={epoch}
            value={draft.code}
            azure={azure}
            isSql={sql}
            onEdit={(code) =>
              patch({
                code,
                debug: draft.debug && { ...draft.debug, checkpoint: 0 },
                solved: false,
                reviewed: false,
                verdict: undefined,
              })
            }
          />
          <div className="line">
            {debugging && (
              <button onClick={() => focusDebug(jump + 1)}>
                Inspect code ↓
              </button>
            )}
            {!sql && !draft.code && (
              <button onClick={() => replace(signature + "\n{\n    \n}")}>
                Insert signature
              </button>
            )}
            <button disabled={!attempted} onClick={() => file(false)}>
              Download code
            </button>
            <button disabled={!attempted} onClick={() => file(true)}>
              Code + 6 tests
            </button>
          </div>
          <Judge
            azure={azure}
            selected={test}
            debugCase={(i) => {
              select(i);
              focusDebug(jump + 1);
              setMode("Debug");
              patch({
                debug: {
                  input: "",
                  expected: "",
                  breaks: [],
                  watches: "",
                  notes: [],
                  ...draft.debug,
                  selected: i,
                  checkpoint: 0,
                },
              });
            }}
            key={epoch + "-" + draft.code}
            index={index}
            ex={ex}
            draft={draft}
            patch={patch}
          />
          {draft.previous && (
            <details>
              <summary>Previous draft</summary>
              <pre>{draft.previous}</pre>
              <button onClick={() => replace(draft.previous ?? "")}>
                Restore previous code
              </button>
            </details>
          )}
        </div>
      </div>
      {debugging && (
        <Debugger
          jump={jump}
          key={epoch + "-" + jump + "-" + draft.code}
          index={index}
          ex={ex}
          draft={draft}
          patch={patch}
          initial={test}
        />
      )}
      {!draft.verdict && !debugging && (
        <div className="spread finish">
          <div>
            <b>How did you do?</b>
            <p className="help">
              Self-assess after testing. A fresh attempt keeps one previous
              draft.
            </p>
          </div>
          <div className="line">
            <button
              disabled={!attempted || draft.solved || draft.reviewed}
              onClick={() =>
                patch({ attempts: draft.attempts + 1, reviewed: true })
              }
            >
              {draft.reviewed ? "Retry recorded" : "Needs practice"}
            </button>
            <button
              className="primary"
              disabled={!attempted || draft.solved}
              onClick={() =>
                patch({
                  attempts: draft.attempts + (draft.reviewed ? 0 : 1),
                  solved: true,
                  reviewed: false,
                })
              }
            >
              {draft.solved ? "Solved ✓" : "Mark solved"}
            </button>
          </div>
        </div>
      )}
      <button
        aria-expanded={solutions}
        onClick={() => setMode(solutions ? "Interview" : "Learn")}
      >
        {solutions ? "Hide solutions" : "Reveal walkthrough & solutions"}
      </button>
      {solutions && (
        <div>
          <p>{ex.example}</p>
          {ex.solutions.map(([title, cost, why, code], j) => (
            <details key={j}>
              <summary>
                {j + 1}. {title}
              </summary>
              <small>{cost}</small>
              <p>{why}</p>
              <pre>{code}</pre>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
