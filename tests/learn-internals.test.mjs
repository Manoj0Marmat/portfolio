import test from "node:test";
import assert from "node:assert/strict";
import { apply, empty, getPrime, growth, heroScript } from "../lib/learn/sim/dictionary.ts";
import dictionary from "../lib/learn/content/csharp/dictionary.ts";
import { csString, runExercise } from "./learn-runtime.mjs";

// Each script runs twice: in the TypeScript simulation that drives the
// animation, and on a real Dictionary<int, string> whose private fields are
// read by reflection. Every snapshot must match field for field.
const scripts = {
  hero: heroScript,
  grow: [
    { op: "new" },
    ...Array.from({ length: 20 }, (_, i) => ({ op: "add", key: i * 3 + 1, value: "v" + i })),
    { op: "remove", key: 4 },
    { op: "remove", key: 31 },
    { op: "add", key: 100, value: "x" },
    { op: "add", key: 101, value: "y" },
    { op: "enumerate" },
  ],
  capacity: [
    { op: "new", capacity: 10 },
    { op: "add", key: 5, value: "a" },
    { op: "ensureCapacity", capacity: 30 },
    { op: "ensureCapacity", capacity: 4 },
    { op: "add", key: 40, value: "b" },
    { op: "count" },
    { op: "trimExcess" },
    { op: "clear" },
    { op: "count" },
    { op: "add", key: 2, value: "c" },
    { op: "trimExcess", capacity: 0 },
    { op: "trimExcess", capacity: 1 },
  ],
  dupes: [
    { op: "new" },
    { op: "get", key: 1 },
    { op: "remove", key: 1 },
    { op: "add", key: 5, value: "a" },
    { op: "add", key: 5, value: "b" },
    { op: "tryAdd", key: 5, value: "c" },
    { op: "set", key: 5, value: "d" },
    { op: "set", key: 6, value: "e" },
    { op: "get", key: 5 },
    { op: "get", key: 99 },
    { op: "getValueOrDefault", key: 99 },
    { op: "getValueOrDefault", key: 6 },
    { op: "tryGetValue", key: 99 },
    { op: "containsKey", key: 6 },
    { op: "remove", key: 99 },
    { op: "remove", key: 5 },
    { op: "remove", key: 5 },
    { op: "containsValue", value: "e" },
    { op: "containsValue", value: "zz" },
  ],
  chains: [
    { op: "new", capacity: 5 },
    { op: "add", key: 3, value: "a" },
    { op: "add", key: 10, value: "b" },
    { op: "add", key: 17, value: "c" },
    { op: "add", key: 24, value: "d" },
    { op: "remove", key: 17 },
    { op: "remove", key: 24 },
    { op: "add", key: 31, value: "e" },
    { op: "add", key: 38, value: "f" },
    { op: "enumerate" },
    { op: "tryGetValue", key: 3 },
  ],
  negative: [
    { op: "new" },
    { op: "add", key: -1, value: "neg" },
    { op: "add", key: -7, value: "neg7" },
    { op: "containsKey", key: -1 },
    { op: "get", key: -7 },
  ],
};

function cs(o, n) {
  const v = (s) => csString(s);
  switch (o.op) {
    case "new":
      return `d = new Dictionary<int, string>(${o.capacity ?? ""}); r = "";`;
    case "add":
      return `r = Try(() => { d.Add(${o.key}, ${v(o.value)}); return ""; });`;
    case "tryAdd":
      return `r = d.TryAdd(${o.key}, ${v(o.value)}) ? "true" : "false";`;
    case "set":
      return `d[${o.key}] = ${v(o.value)}; r = "";`;
    case "get":
      return `r = Try(() => Q(d[${o.key}]));`;
    case "tryGetValue":
      return `r = d.TryGetValue(${o.key}, out var p${n}) ? "true, pair = " + Q(p${n}) : "false, pair = null";`;
    case "getValueOrDefault":
      return `r = Q(d.GetValueOrDefault(${o.key}));`;
    case "containsKey":
      return `r = d.ContainsKey(${o.key}) ? "true" : "false";`;
    case "containsValue":
      return `r = d.ContainsValue(${v(o.value)}) ? "true" : "false";`;
    case "remove":
      return `r = d.Remove(${o.key}) ? "true" : "false";`;
    case "clear":
      return `d.Clear(); r = "";`;
    case "count":
      return `r = d.Count.ToString();`;
    case "enumerate":
      return `r = string.Join(", ", d.Select(x => x.Key));`;
    case "ensureCapacity":
      return `r = d.EnsureCapacity(${o.capacity}).ToString();`;
    case "trimExcess":
      return `r = Try(() => { d.TrimExcess(${o.capacity ?? ""}); return ""; });`;
  }
}

function source(list) {
  const bodies = list.map(
    (ops, i) => `
  static string Script${i}() {
    var snaps = new List<string>();
    Dictionary<int, string> d = null;
    string r = "";
${ops.map((o, n) => `    ${cs(o, n)} snaps.Add(Snap(d, r));`).join("\n")}
    return "[" + string.Join(",", snaps) + "]";
  }`,
  );
  return `using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
public static class Exercise {
  const BindingFlags All = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance;
  static string Q(string s) => s == null ? "null" : "\\"" + s + "\\"";
  static string J(string s) => s == null ? "null" : "\\"" + s.Replace("\\\\", "\\\\\\\\").Replace("\\"", "\\\\\\"") + "\\"";
  static string Try(Func<string> f) { try { return f(); } catch (Exception e) { return e.GetType().Name; } }
  static object F(object o, string name) => o.GetType().GetField(name, All).GetValue(o);
  static string Snap(Dictionary<int, string> d, string result) {
    var b = (int[])F(d, "_buckets");
    var e = (Array)F(d, "_entries");
    int count = (int)F(d, "_count");
    var sb = new StringBuilder("{\\"buckets\\":[");
    if (b != null) sb.Append(string.Join(",", b));
    sb.Append("],\\"entries\\":[");
    if (e != null) for (int i = 0; i < e.Length; i++) {
      if (i > 0) sb.Append(',');
      if (i >= count) { sb.Append("null"); continue; }
      var x = e.GetValue(i);
      sb.Append("{\\"h\\":").Append((uint)F(x, "hashCode"))
        .Append(",\\"n\\":").Append((int)F(x, "next"))
        .Append(",\\"k\\":").Append((int)F(x, "key"))
        .Append(",\\"v\\":").Append(J((string)F(x, "value"))).Append('}');
    }
    sb.Append("],\\"count\\":").Append(count)
      .Append(",\\"freeList\\":").Append((int)F(d, "_freeList"))
      .Append(",\\"freeCount\\":").Append((int)F(d, "_freeCount"))
      .Append(",\\"version\\":").Append((int)F(d, "_version"))
      .Append(",\\"result\\":").Append(J(result)).Append('}');
    return sb.ToString();
  }
  public static string Test(int i) {
    switch (i) {
${list.map((_, i) => `      case ${i}: return Script${i}();`).join("\n")}
      default: return "";
    }
  }
${bodies.join("\n")}
}`;
}

function simSnapshots(ops) {
  let state = empty();
  return ops.map((o, line) => {
    const run = apply(state, o, line);
    state = run.state;
    return {
      buckets: state.buckets,
      entries: state.entries.map((e, i) =>
        i < state.count && e ? { h: e.hashCode, n: e.next, k: e.key, v: e.value } : null,
      ),
      count: state.count,
      freeList: state.freeList,
      freeCount: state.freeCount,
      version: state.version,
      result: run.result,
    };
  });
}

test("the Dictionary animation matches real .NET 10 internals after every step", async () => {
  const names = Object.keys(scripts);
  const outputs = await runExercise(source(Object.values(scripts)), names.length);
  // Guard against a vacuous pass: the real dictionary must have grown 3 → 7.
  assert.equal(JSON.parse(outputs[0])[4].buckets.length, 7);
  names.forEach((name, i) => {
    const real = JSON.parse(outputs[i]);
    const sim = simSnapshots(scripts[name]);
    assert.equal(sim.length, real.length, `${name}: step count`);
    sim.forEach((step, n) =>
      assert.deepEqual(step, real[n], `${name}, step ${n}: ${JSON.stringify(scripts[name][n])}`),
    );
  });
});

test("the prime table and the page's resize numbers match real .NET", async () => {
  const asks = [10104, 12144, 30000, 100000, 160000, 200000];
  const [real] = await runExercise(
    `using System; using System.Collections.Generic; using System.Linq;
public static class Exercise {
  public static string Test(int i) {
    var primes = new[] { ${asks.join(", ")} }.Select(n => new Dictionary<int, int>().EnsureCapacity(n));
    var d = new Dictionary<int, int>();
    int resizes = 0; long moved = 0;
    for (int k = 0; k < 100000; k++) {
      int before = d.Capacity;
      d.Add(k, k);
      if (before != 0 && d.Capacity != before) { resizes++; moved += before; }
    }
    return string.Join(",", primes) + "|" + resizes + "|" + moved + "|" + d.Capacity;
  }
}`,
    1,
  );
  const sim = growth(100000);
  assert.equal(real, `${asks.map(getPrime).join(",")}|${sim.resizes}|${sim.moved}|${sim.capacity}`);
  const text = dictionary.perf.find((p) => p.id === "resize-growth").numbers;
  assert.ok(text.includes(`${sim.resizes} resizes`), text);
  assert.ok(text.includes(sim.moved.toLocaleString("en-US")), text);
});

test("hero script hits a collision, a prime resize and a free-slot reuse", () => {
  const states = [];
  let state = empty();
  for (const o of heroScript) states.push((state = apply(state, o).state));
  assert.equal(states[3].buckets.length, 3, "three racks before the 4th pair");
  assert.equal(states[4].buckets.length, 7, "ExpandPrime(3) = 7");
  assert.equal(states[7].freeCount, 1, "Remove frees a slot");
  assert.equal(states[8].freeCount, 0, "the next Add reuses it");
  assert.equal(states[8].entries[0]?.key, 19, "token 19 lands in freed slot 0");
});
