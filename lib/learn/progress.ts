// Drill progress for Code Katta, kept in the visitor's browser. Scheduling is
// DevQuest's engine (spaced repetition 0/1/3/7/14/30/75 days, a miss returns in
// 10 minutes), reused through lib/practice so there is one schedule, not two.
import { fresh, matches, questSchema, record, type Quest } from "../practice/index.ts";
import type { Drill } from "./types.ts";

export const STORE_KEY = "learn:quest:v1";
export const RECENT_KEY = "learn:recent:v1";

/** Drill kinds mapped onto DevQuest's games, so XP and stats mean the same thing. */
export const GAME: Record<Drill["kind"], number> = {
  recall: 5, // Syntax Sniper: fill the missing code
  predict: 3, // Predict Output
  tool: 10, // Concept Battle: pick the better fit
  spot: 1, // Bug Hunter: tap the faulty line
};

type Store = Pick<Storage, "getItem" | "setItem"> | undefined;

export function load(store: Store): Quest {
  try {
    const raw = store?.getItem(STORE_KEY);
    return raw ? questSchema.parse(JSON.parse(raw)) : fresh();
  } catch {
    return fresh();
  }
}

export function save(store: Store, q: Quest) {
  try {
    store?.setItem(STORE_KEY, JSON.stringify(q));
  } catch {
    // Private mode or full storage: progress just won't persist.
  }
}

export function attempt(
  q: Quest,
  drill: Pick<Drill, "id" | "kind" | "level">,
  topic: string,
  ok: boolean,
  opts: { ms: number; hint?: boolean; session: string; at?: number },
): Quest {
  const at = opts.at ?? Date.now();
  return record(q, {
    id: drill.id,
    at,
    game: GAME[drill.kind],
    topic: topic.slice(0, 50),
    level: drill.level,
    ok,
    ms: Math.max(0, Math.min(300000, Math.round(opts.ms))),
    hint: !!opts.hint,
    session: opts.session,
    token: `${opts.session}-${at.toString(36)}-${drill.id}`.slice(0, 100),
  });
}

/** Drill ids that are new or due now, due ones first. */
export function dueIds(q: Quest, ids: string[], now = Date.now()) {
  const seen = ids.filter((id) => q.memory[id] && q.memory[id].due <= now);
  const unseen = ids.filter((id) => !q.memory[id]);
  return [...seen.sort((a, b) => q.memory[a].due - q.memory[b].due), ...unseen];
}

/** Consecutive days with at least one answer, ending today (or yesterday). */
export function streak(q: Quest, now = Date.now()) {
  const day = (t: number) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  let n = 0;
  let t = now;
  if (!q.days[day(t)]?.count) t -= 86400000;
  while (q.days[day(t)]?.count) {
    n++;
    t -= 86400000;
  }
  return n;
}

/**
 * Recall answers are checked like a notepad interview: exact spelling and case,
 * but a receiver and arguments are fine ("stand.TryAdd(21, x)" counts for TryAdd).
 */
export function checkRecall(lang: "cs" | "sql", raw: string, answer: string, accept: string[] = []) {
  const input = raw.trim();
  if (!input) return false;
  if ([answer, ...accept].some((a) => matches(lang, input, a))) return true;
  const ident = input.replace(/^[\w\])>]+\s*\.\s*/, "").match(/^[A-Za-z_]\w*/)?.[0];
  if (!ident) return false;
  return lang === "sql" ? ident.toLowerCase() === answer.toLowerCase() : ident === answer;
}

/** Progress as a copy/paste code, to move it to another device. */
export function encode(q: Quest) {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, q }));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return "KATTA1." + btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decode(code: string): Quest {
  const body = code.trim().replace(/^KATTA1\./, "").replaceAll("-", "+").replaceAll("_", "/");
  const bin = atob(body + "=".repeat((4 - (body.length % 4)) % 4));
  const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  if (data?.v !== 1) throw new Error("This code is from a different version.");
  return questSchema.parse(data.q);
}
