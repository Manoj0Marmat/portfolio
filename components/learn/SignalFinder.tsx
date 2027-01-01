"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { findSignals, type SignalSource } from "@/lib/learn/signals";

const EXAMPLES = [
  "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
  "Given an array of strings, group the anagrams together.",
  "Return the first non-repeating character in a string.",
  "List every customer, including customers who have never placed an order.",
];

export function SignalFinder({ sources }: { sources: SignalSource[] }) {
  const [text, setText] = useState(EXAMPLES[0]);
  const { hits, ranges } = useMemo(() => findSignals(text, sources), [text, sources]);

  const marked = useMemo(() => {
    const parts: React.ReactNode[] = [];
    let at = 0;
    ranges.forEach(([s, e], i) => {
      parts.push(<Fragment key={`t${i}`}>{text.slice(at, s)}</Fragment>);
      parts.push(
        <mark key={`m${i}`} className="sig">
          {text.slice(s, e)}
        </mark>,
      );
      at = e;
    });
    parts.push(<Fragment key="end">{text.slice(at)}</Fragment>);
    return parts;
  }, [text, ranges]);

  return (
    <div className="space-y-6" data-learn-quiet>
      <div className="space-y-2">
        <label htmlFor="signal-text" className="block font-medium">
          Paste an interview problem
        </label>
        <textarea id="signal-text" rows={5} className="notepad" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex, i) => (
            <button key={i} type="button" className="ctrl min-h-9 text-xs" onClick={() => setText(ex)}>
              Example {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">Signals found</p>
        <p className="panel p-4 leading-8">{marked}</p>
      </div>
      <div aria-live="polite">
        {hits.length ? (
          <ul className="space-y-3">
            {hits.map((h) => (
              <li key={h.slug + h.signal.phrase} className="border-l-2 border-accent/60 pl-4">
                <p className="text-sm text-muted">
                  Matched <span className="font-mono text-foreground">{h.words.join(", ")}</span>
                </p>
                <p className="mt-1">
                  → <span className="font-mono text-accent">{h.signal.think}</span>
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">{h.signal.why}</p>
                <Link
                  href={`/learn/${h.track}/${h.slug}${h.signal.member ? `#${h.signal.member}` : "#interview"}`}
                  className="mt-1 inline-block text-sm text-accent hover:underline"
                >
                  Open {h.short} →
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">
            No signals yet. Only topics with finished pages are searched, so more phrases are recognised as topics are added.
          </p>
        )}
      </div>
    </div>
  );
}
