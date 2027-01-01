"use client";

import { useState } from "react";
import { decode, dueIds, encode, streak } from "@/lib/learn/progress";
import { useQuest, writeQuest } from "@/lib/learn/store";

/** Stats plus the copy/paste code that moves progress between devices. */
export function ProgressPanel({ drillIds }: { drillIds: string[] }) {
  const q = useQuest();
  const [code, setCode] = useState("");
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  if (!q) return null;

  const seen = drillIds.filter((id) => q.memory[id]);
  const due = dueIds(q, drillIds).filter((id) => q.memory[id]).length;
  const mastered = seen.filter((id) => q.memory[id].stage >= 5).length;
  const stat = (label: string, value: number) => (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-mono text-2xl font-semibold tabular-nums">{value}</dd>
    </div>
  );

  return (
    <section aria-label="Your progress" className="space-y-4" data-learn-quiet>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stat("Day streak", streak(q))}
        {stat("Due now", due)}
        {stat("Practised", seen.length)}
        {stat(`Mastered of ${drillIds.length}`, mastered)}
      </dl>
      <details className="panel p-4">
        <summary className="cursor-pointer text-sm">Move your progress to another device</summary>
        <div className="mt-3 space-y-4 text-sm">
          <p className="text-muted">
            Progress lives in this browser only. Copy the code here and paste it on your phone or tablet. Browsers can clear site
            data after a few weeks without a visit, so the code is also your backup.
          </p>
          <div className="space-y-2">
            <button
              type="button"
              className="ctrl px-4 text-sm"
              onClick={async () => {
                const c = encode(q);
                setCode(c);
                try {
                  await navigator.clipboard.writeText(c);
                  setNote("Copied the code.");
                } catch {
                  setNote("Select the code below and copy it.");
                }
              }}
            >
              Copy my progress code
            </button>
            {code ? (
              <textarea id="progress-code-out" readOnly value={code} rows={3} className="notepad" onFocus={(e) => e.currentTarget.select()} aria-label="Your progress code" />
            ) : null}
          </div>
          <div className="space-y-2">
            <label htmlFor="progress-code-in" className="block">
              Paste a code from another device
            </label>
            <textarea id="progress-code-in" rows={3} className="notepad" value={paste} onChange={(e) => { setPaste(e.target.value); setConfirming(false); }} placeholder="KATTA1.…" />
            {!confirming ? (
              <button type="button" className="ctrl px-4 text-sm" disabled={!paste.trim()} onClick={() => setConfirming(true)}>
                Load this code
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span>This replaces the progress on this device.</span>
                <button
                  type="button"
                  className="ctrl px-4 text-sm"
                  onClick={() => {
                    try {
                      writeQuest(decode(paste));
                      setNote("Progress loaded.");
                      setPaste("");
                    } catch {
                      setNote("That code couldn't be read. Copy it again from the other device.");
                    }
                    setConfirming(false);
                  }}
                >
                  Replace
                </button>
                <button type="button" className="ctrl px-4 text-sm text-muted" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
          <p aria-live="polite" className="text-accent">
            {note}
          </p>
        </div>
      </details>
    </section>
  );
}
