import test from "node:test";
import assert from "node:assert/strict";
import { attempt, checkRecall, decode, dueIds, encode, load, save, streak, STORE_KEY } from "../lib/learn/progress.ts";
import { findSignals } from "../lib/learn/signals.ts";
import { TOPICS } from "../lib/learn/content/index.ts";
import { fresh } from "../lib/practice/index.ts";

const drill = { id: "learn-cs-dict-recall-tryadd", kind: "recall", level: 0 };

test("recall answers are checked like a notepad interview", () => {
  assert.ok(checkRecall("cs", "TryAdd", "TryAdd"));
  assert.ok(checkRecall("cs", "  stand.TryAdd(21, \"x\");", "TryAdd"));
  assert.ok(checkRecall("cs", "dict . TryAdd", "TryAdd"));
  assert.ok(!checkRecall("cs", "tryadd", "TryAdd"), "C# is case-sensitive");
  assert.ok(!checkRecall("cs", "TryAddd", "TryAdd"));
  assert.ok(!checkRecall("cs", "", "TryAdd"));
  assert.ok(checkRecall("sql", "left join", "LEFT JOIN"));
  assert.ok(checkRecall("sql", "coalesce", "COALESCE"));
});

test("drill answers are scheduled by the DevQuest engine", () => {
  const session = "s1";
  const t0 = Date.UTC(2027, 0, 1, 9);
  let q = attempt(fresh(), drill, "Dictionary", false, { ms: 4000, session, at: t0 });
  assert.equal(q.memory[drill.id].stage, 0);
  assert.equal(q.memory[drill.id].due, t0 + 600000, "a miss comes back in 10 minutes");
  assert.deepEqual(dueIds(q, [drill.id, "learn-new"], t0 + 700000), [drill.id, "learn-new"]);
  q = attempt(q, drill, "Dictionary", true, { ms: 3000, session, at: t0 + 700000 });
  assert.equal(q.memory[drill.id].stage, 1);
  assert.equal(q.memory[drill.id].due, t0 + 700000 + 86400000, "then tomorrow");
  assert.deepEqual(dueIds(q, [drill.id], t0 + 800000), [], "not due again today");
  assert.equal(q.byTopic.Dictionary.count, 2);
  assert.equal(streak(q, t0 + 800000), 1);
});

test("progress survives storage and the copy/paste code", () => {
  const q = attempt(fresh(), drill, "Dictionary", true, { ms: 2000, session: "s2", at: Date.UTC(2027, 0, 2) });
  const mem = new Map();
  const store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  save(store, q);
  assert.ok(mem.has(STORE_KEY));
  assert.deepEqual(load(store), q);
  assert.deepEqual(load({ getItem: () => "{not json", setItem() {} }), fresh(), "corrupt storage falls back to empty");
  assert.deepEqual(load(undefined), fresh());
  const code = encode(q);
  assert.match(code, /^KATTA1\.[A-Za-z0-9_-]+$/);
  assert.deepEqual(decode(code), q);
  assert.throws(() => decode("KATTA1.e30"), "wrong version is rejected");
});

test("the Signal Finder spots problem phrases and links the tool", () => {
  const sources = TOPICS.map((t) => ({ track: t.track, slug: t.slug, short: t.short, signals: t.interview.signals }));
  const text = "Given an array of integers, return indices of the two numbers such that they add up to target.";
  const { hits, ranges } = findSignals(text, sources);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].slug, "dictionary");
  assert.equal(text.slice(...ranges[0]), "add up to");
  assert.deepEqual(findSignals("Reverse a string in place.", sources).hits, []);
  // Whole words only: "grouped" should not match the signal word "group".
  assert.equal(findSignals("a regrouping plan", sources).hits.length, 0);
});
