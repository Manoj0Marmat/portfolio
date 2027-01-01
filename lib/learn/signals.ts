// The Signal Finder: spots the phrases in an interview problem that point to
// a tool. A plain local matcher, so it works offline on any device.
import type { Signal } from "./types.ts";

export type SignalSource = { track: string; slug: string; short: string; signals: Signal[] };
export type SignalHit = {
  track: string;
  slug: string;
  short: string;
  signal: Signal;
  words: string[];
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = (phrase: string) =>
  new RegExp(`(^|[^a-z0-9])(${escape(phrase.toLowerCase()).replace(/\s+/g, "\\s+")})(?=$|[^a-z0-9])`, "g");

/** Matches, strongest first, plus the [start, end) ranges to highlight. */
export function findSignals(text: string, sources: SignalSource[]) {
  const lower = text.toLowerCase();
  const hits: SignalHit[] = [];
  const ranges: [number, number][] = [];
  for (const src of sources)
    for (const signal of src.signals) {
      const words: string[] = [];
      for (const phrase of signal.match) {
        const re = pattern(phrase);
        let m: RegExpExecArray | null;
        let found = false;
        while ((m = re.exec(lower))) {
          const start = m.index + m[1].length;
          ranges.push([start, start + m[2].length]);
          found = true;
        }
        if (found) words.push(phrase);
      }
      if (words.length) hits.push({ track: src.track, slug: src.slug, short: src.short, signal, words });
    }
  hits.sort((a, b) => b.words.length - a.words.length);
  return { hits, ranges: merge(ranges) };
}

function merge(ranges: [number, number][]) {
  const sorted = ranges.slice().sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
}
