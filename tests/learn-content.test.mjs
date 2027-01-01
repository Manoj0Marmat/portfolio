import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { topicSchema } from "../lib/learn/types.ts";
import { TOPICS } from "../lib/learn/content/index.ts";
import { CATALOG } from "../lib/learn/catalog.ts";
import { DICTIONARY_PRESETS } from "../lib/learn/sim/dictionary-presets.ts";
import { JOIN_PRESETS } from "../lib/learn/sim/joins.ts";
import { catalog as lessons } from "../app/(admin)/admin/studio/lessons.ts";

const api = JSON.parse(fs.readFileSync(new URL("../lib/learn/api/dotnet.json", import.meta.url)));
const presets = { "chappal-stand": DICTIONARY_PRESETS, registers: JOIN_PRESETS };
const typeByShortName = Object.fromEntries(
  Object.keys(api.types).map((full) => [full.split(".").pop().replace(/`\d+$/, ""), api.types[full]]),
);

test("every topic matches the schema and is listed as ready in the catalog", () => {
  for (const topic of TOPICS) {
    topicSchema.parse(topic);
    const entry = CATALOG.find((c) => c.track === topic.track && c.slug === topic.slug);
    assert.ok(entry?.ready, `${topic.slug} must be a ready catalog entry`);
  }
  for (const entry of CATALOG.filter((c) => c.ready))
    assert.ok(
      TOPICS.some((t) => t.track === entry.track && t.slug === entry.slug),
      `catalog says ${entry.slug} is ready but it has no content`,
    );
});

test("every public member of the topic's .NET type has a card", () => {
  for (const topic of TOPICS.filter((t) => t.apiType)) {
    const type = api.types[topic.apiType];
    assert.ok(type, `${topic.apiType} is missing from lib/learn/api/dotnet.json; run tools/learn/api-extract.mjs`);
    const covered = new Set(
      topic.groups.flatMap((g) => g.members.filter((m) => !m.from).flatMap((m) => m.api ?? [m.name])),
    );
    const missing = [...new Set(type.members.map((m) => m.name))].filter((name) => !covered.has(name));
    assert.deepEqual(missing, [], `${topic.slug} has no card for: ${missing.join(", ")}`);
    const unknown = [...covered].filter((name) => !type.members.some((m) => m.name === name));
    assert.deepEqual(unknown, [], `${topic.slug} cards name members .NET doesn't have: ${unknown.join(", ")}`);
  }
});

test("members declared on other types point at real reflected members", () => {
  for (const topic of TOPICS)
    for (const m of topic.groups.flatMap((g) => g.members).filter((m) => m.from)) {
      const [typeName, member] = m.from.split(".");
      const type = typeByShortName[typeName];
      assert.ok(type, `${m.id}: unknown type ${typeName}`);
      assert.ok(type.members.some((x) => x.name === member), `${m.id}: ${m.from} not found`);
    }
});

test("ids, links and drills are consistent", () => {
  const drillIds = new Set();
  const lessonIds = new Set([...lessons.cs, ...lessons.sql].map((l) => l.id));
  for (const topic of TOPICS) {
    const members = topic.groups.flatMap((g) => g.members);
    const memberIds = new Set(members.map((m) => m.id));
    assert.equal(memberIds.size, members.length, `${topic.slug}: duplicate member id`);
    const patternIds = new Set(topic.perf.map((p) => p.id));
    const scene = presets[topic.scene.id] ?? {};
    for (const m of members) {
      for (const p of m.patterns ?? []) assert.ok(patternIds.has(p), `${m.id}: unknown pattern ${p}`);
      if (m.demo) assert.ok(scene[m.demo], `${m.id}: unknown demo ${m.demo}`);
      if (m.lesson) assert.ok(lessonIds.has(m.lesson), `${m.id}: unknown studio lesson ${m.lesson}`);
    }
    for (const s of topic.interview.signals)
      if (s.member) assert.ok(memberIds.has(s.member), `signal points at unknown member ${s.member}`);
    for (const d of topic.drills) {
      assert.ok(!drillIds.has(d.id), `duplicate drill id ${d.id}`);
      drillIds.add(d.id);
      assert.match(d.id, /^learn-/);
      if (d.kind === "predict" || d.kind === "tool") assert.ok(d.options.includes(d.answer), `${d.id}: answer not in options`);
      if (d.kind === "spot") assert.ok(d.line < d.code.split("\n").length, `${d.id}: line out of range`);
      if (d.kind === "recall" && d.member) assert.ok(memberIds.has(d.member), `${d.id}: unknown member`);
    }
  }
});
