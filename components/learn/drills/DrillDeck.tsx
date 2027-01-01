"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Token } from "@/lib/learn/highlight";
import { attempt, checkRecall, dueIds } from "@/lib/learn/progress";
import { useQuest, writeQuest } from "@/lib/learn/store";
import type { Drill } from "@/lib/learn/types";

export type DeckItem = { drill: Drill; topic: string; href: string; code?: Token[][] };

const KIND = { recall: "Recall · no IDE", predict: "Predict the output", tool: "Pick the tool", spot: "Spot the anti-pattern" };

function Code({ lines, pick, picked, right }: { lines: Token[][]; pick?: (i: number) => void; picked?: number; right?: number }) {
  return (
    <pre className="code" data-lenis-prevent>
      <code>
        {lines.map((line, i) => {
          const body = line.length ? line.map((t, j) => <span key={j} className={t.cls}>{t.text}</span>) : "​";
          if (!pick) return <span key={i} className="line">{body}</span>;
          const state = picked === undefined ? "" : i === right ? "answer-good" : i === picked ? "answer-bad" : "";
          return (
            <button
              key={i}
              type="button"
              disabled={picked !== undefined}
              onClick={() => pick(i)}
              className={`line w-full rounded border border-transparent text-left hover:border-white/20 ${state}`}
              aria-label={`Line ${i + 1}`}
            >
              {body}
            </button>
          );
        })}
      </code>
    </pre>
  );
}

function Card({ item, onDone }: { item: DeckItem; onDone: (ok: boolean, hint: boolean) => void }) {
  const d = item.drill;
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<string | number | undefined>();
  const [result, setResult] = useState<"right" | "wrong" | "shown" | undefined>();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

  const finish = (ok: boolean, shown = false) => {
    setResult(shown ? "shown" : ok ? "right" : "wrong");
    onDone(ok && !shown, false);
  };
  const answerText = d.kind === "spot" ? `Line ${d.line + 1} · ${d.pattern}` : d.answer;

  return (
    <div className="space-y-4">
      <p className="text-lg leading-7">{d.prompt}</p>
      {d.kind === "recall" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!result && text.trim()) finish(checkRecall(d.lang, text, d.answer, d.accept));
          }}
          className="space-y-3"
        >
          <label htmlFor={`recall-${d.id}`} className="sr-only">
            Your answer
          </label>
          <input
            id={`recall-${d.id}`}
            ref={inputRef}
            className="notepad"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={d.lang === "cs" ? "Type the member name, e.g. map.Something(…)" : "Type the keyword or function"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            readOnly={!!result}
          />
          {!result ? (
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="ctrl px-5 text-sm">
                Check
              </button>
              <button type="button" className="ctrl px-4 text-sm text-muted" onClick={() => finish(false, true)}>
                Show answer
              </button>
            </div>
          ) : null}
        </form>
      ) : null}
      {d.kind === "predict" || d.kind === "tool" ? (
        <>
          {d.kind === "predict" && item.code ? <Code lines={item.code} /> : null}
          <div className="grid gap-2 sm:grid-cols-2">
            {d.options.map((o) => {
              const state = result ? (o === d.answer ? "answer-good" : o === chosen ? "answer-bad" : "") : "";
              return (
                <button
                  key={o}
                  type="button"
                  disabled={!!result}
                  onClick={() => {
                    setChosen(o);
                    finish(o === d.answer);
                  }}
                  className={`ctrl min-h-12 justify-start whitespace-pre-wrap rounded-xl px-4 py-2 text-left font-mono text-sm ${state}`}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
      {d.kind === "spot" && item.code ? (
        <Code
          lines={item.code}
          picked={typeof chosen === "number" ? chosen : undefined}
          right={d.line}
          pick={(i) => {
            setChosen(i);
            finish(i === d.line);
          }}
        />
      ) : null}
      <div aria-live="polite">
        {result ? (
          <div className={`caption ${result === "right" ? "" : ""}`} data-outcome={result === "right" ? "found" : "error"}>
            <p className="font-semibold">
              {result === "right" ? "Right." : result === "shown" ? "Here's the answer." : "Not quite."}{" "}
              <span className="font-mono">{answerText}</span>
            </p>
            <p className="mt-1 leading-6 text-muted">{d.why}</p>
            <Link href={item.href} className="mt-1 inline-block text-sm text-accent hover:underline">
              Revisit {item.topic} →
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * A run of drills. mode "due" orders by the spaced-repetition schedule;
 * mode "topic" keeps the authored order.
 */
export function DrillDeck({ items, mode, emptyText }: { items: DeckItem[]; mode: "topic" | "due"; emptyText?: string }) {
  const quest = useQuest();
  const [order, setOrder] = useState<DeckItem[] | null>(null);
  const [pos, setPos] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const started = useRef(0);
  const session = useRef("");

  useEffect(() => {
    started.current = Date.now();
  }, []);

  // The order is fixed the first time progress is available, so answering a
  // drill (which reschedules it) doesn't reshuffle the deck mid-session.
  if (quest && order === null) {
    const ids = items.map((i) => i.drill.id);
    const sorted = mode === "due" ? dueIds(quest, ids) : ids;
    setOrder(sorted.map((id) => items.find((i) => i.drill.id === id)!));
  }

  if (!quest || !order) return <div className="panel min-h-48 p-5 text-muted">Loading your progress…</div>;
  if (!order.length)
    return <div className="panel p-5 text-muted">{emptyText ?? "Nothing due. Come back tomorrow, or practise a topic page."}</div>;

  const item = order[pos];
  if (!item)
    return (
      <div className="panel space-y-3 p-5" aria-live="polite">
        <p className="text-lg font-semibold">
          Done: {score.right} of {score.total} right.
        </p>
        <p className="text-muted">Misses come back in 10 minutes; right answers come back in a day, then 3, 7, 14, 30 and 75 days.</p>
        <button
          type="button"
          className="ctrl px-5 text-sm"
          onClick={() => {
            setPos(0);
            setAnswered(false);
            setScore({ right: 0, total: 0 });
            started.current = Date.now();
          }}
        >
          Go again
        </button>
      </div>
    );

  return (
    <div className="panel space-y-4 p-4 sm:p-5" data-learn-quiet>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
        <span className="uppercase tracking-widest">
          {KIND[item.drill.kind]} · {item.topic}
        </span>
        <span className="tabular-nums">
          {pos + 1} / {order.length}
        </span>
      </div>
      <Card
        key={item.drill.id}
        item={item}
        onDone={(ok, hint) => {
          setAnswered(true);
          setScore((s) => ({ right: s.right + Number(ok), total: s.total + 1 }));
          session.current ||= "s" + Math.random().toString(36).slice(2, 10);
          writeQuest(attempt(quest, item.drill, item.topic, ok, { ms: Date.now() - started.current, hint, session: session.current }));
        }}
      />
      {answered ? (
        <button
          type="button"
          className="ctrl px-5 text-sm"
          onClick={() => {
            setPos((p) => p + 1);
            setAnswered(false);
            started.current = Date.now();
          }}
        >
          {pos + 1 < order.length ? "Next" : "Finish"}
        </button>
      ) : null}
    </div>
  );
}
