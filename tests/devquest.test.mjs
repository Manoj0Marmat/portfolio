import test from "node:test";
import assert from "node:assert/strict";
import { cards, topics } from "../app/(admin)/admin/studio/devquest/content.ts";
import {
  games,
  record,
  fresh,
  deck,
  questSchema,
  dateKey,
} from "../app/(admin)/admin/studio/devquest/engine.ts";
import { stateSchema } from "../app/(admin)/admin/studio/model.ts";
import fs from "node:fs";
const event = {
  id: "cs-array-sort",
  token: "one",
  session: "morning",
  ms: 3300,
  game: 15,
  topic: "C#",
  ok: false,
  hint: false,
  level: 0,
  at: Date.now(),
};
test("All ten subjects and 15 games plus quick practice generate answerable rounds", () => {
  assert.equal(games.length, 16);
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  assert.equal(topics.length, 10);
  for (const t of topics)
    assert.ok(cards.filter((c) => c.topic === t).length >= 4);
  for (const c of cards) assert.ok(c.term && c.use && c.why && c.example);
  for (let i = 0; i < games.length; i++) {
    const questions = deck(cards, i);
    assert.ok(questions.length >= 4);
    for (const x of questions) {
      assert.equal(x.options.length, new Set(x.options).size, x.prompt);
      if (x.kind === "order" || x.kind === "memory")
        assert.deepEqual(JSON.parse(x.answer).sort(), x.options.slice().sort());
      else if (x.kind === "type")
        assert.ok(x.code.includes("____") && x.answer.trim());
      else assert.ok(x.options.includes(x.answer) && x.options.length >= 2);
    }
  }
});
test("Scoring separates first attempts, rapid repeats and spaced recall", () => {
  const a = record(fresh(), event);
  assert.equal(a.memory[event.id].due, event.at + 600000);
  assert.equal(record(a, event), a);
  const b = record(a, {
    ...event,
    token: "two",
    ok: true,
    at: event.at + 600001,
  });
  assert.equal(b.memory[event.id].stage, 1);
  assert.equal(b.memory[event.id].first, false);
  const c = record(b, {
    ...event,
    token: "three",
    ok: true,
    at: event.at + 600002,
  });
  assert.equal(c.memory[event.id].stage, 1);
  assert.equal(c.sessions, 1);
  assert.equal(c.best, 2);
  assert.equal(c.byGame[15].right, 2);
  assert.equal(c.byGame[15].count, 3);
  assert.equal(c.byGame[15].xp, 12);
  const d = record(c, {
    ...event,
    session: "late",
    token: "four",
    at: b.memory[event.id].due,
    ok: true,
  });
  assert.equal(d.memory[event.id].stage, 2);
  assert.equal(d.sessions, 2);
  assert.equal(d.days[dateKey(event.at)].right >= 0, true);
});
test("Lifetime totals survive bounded history and round-trip through old and new saves", () => {
  let q = fresh();
  for (let i = 0; i < 220; i++)
    q = record(q, { ...event, token: "t" + i, ok: true });
  assert.equal(q.history.length, 150);
  assert.equal(q.byTopic["C#"].count, 220);
  assert.equal(q.best, 220);
  assert.equal(stateSchema.shape.quest.parse(undefined), undefined);
  assert.deepEqual(questSchema.parse(JSON.parse(JSON.stringify(q))), q);
  assert.equal(
    questSchema.safeParse({ ...q, snippets: { cs: "x".repeat(16001) } })
      .success,
    false,
  );
});
test("Manifest launches the private page and offline cache excludes admin and API responses", () => {
  const m = JSON.parse(fs.readFileSync("public/devquest.webmanifest"));
  assert.equal(m.start_url, "/admin/studio/devquest");
  assert.equal(m.display, "standalone");
  const sw = fs.readFileSync("devquest-sw.js", "utf8");
  assert.ok(
    sw.includes('credentials:"omit"') || sw.includes('credentials: "omit"'),
  );
  assert.ok(!sw.includes("/api/studio"));
  assert.ok(!sw.includes("cache.put("));
});
