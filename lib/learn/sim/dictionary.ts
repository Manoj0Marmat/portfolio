// Step-by-step model of System.Collections.Generic.Dictionary<int, string> as
// written in .NET 10 (dotnet/runtime: Dictionary.cs, HashHelpers.cs).
// An int hashes to itself, so every bucket number shown here is the one real
// .NET picks. tests/learn-internals.test.mjs replays the same operations on a
// real Dictionary and compares its private fields with these snapshots.

export const PRIMES = [
  3, 7, 11, 17, 23, 29, 37, 47, 59, 71, 89, 107, 131, 163, 197, 239, 293, 353,
  431, 521, 631, 761, 919, 1103, 1327, 1597, 1931, 2333, 2801, 3371, 4049, 4861,
  5839, 7013, 8419, 10103, 12143, 14591, 17519, 21023, 25229, 30293, 36353,
  43627, 52361, 62851, 75431, 90523, 108631, 130363, 156437, 187751, 225307,
  270371, 324449, 389357, 467237, 560689, 672827, 807403, 968897, 1162687,
  1395263, 1674319, 2009191, 2411033, 2893249, 3471899, 4166287, 4999559,
  5999471, 7199369,
];

/** Resizes a Dictionary makes while n pairs are added to an empty one. */
export function growth(n: number) {
  let capacity = 0;
  let resizes = 0;
  let moved = 0;
  for (let count = 0; count < n; count++) {
    if (capacity === 0) capacity = getPrime(0);
    else if (count === capacity) {
      moved += capacity;
      capacity = expandPrime(capacity);
      resizes++;
    }
  }
  return { resizes, moved, capacity };
}
const HASH_PRIME = 101;
const START_OF_FREE_LIST = -3;

function isPrime(n: number) {
  if ((n & 1) === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}
/** HashHelpers.GetPrime: smallest table prime >= min. */
export function getPrime(min: number) {
  for (const p of PRIMES) if (p >= min) return p;
  for (let i = min | 1; i < 2147483647; i += 2)
    if (isPrime(i) && (i - 1) % HASH_PRIME !== 0) return i;
  return min;
}
/** HashHelpers.ExpandPrime: the size used when every slot is taken. */
export function expandPrime(oldSize: number) {
  return getPrime(2 * oldSize);
}

export type Entry = {
  hashCode: number;
  /** Next slot in the same rack's chain, -1 = end. Freed slots store -3 - nextFree. */
  next: number;
  key: number;
  value: string | null;
};
export type DictState = {
  /** 1-based slot index per bucket; 0 = empty. Empty array = not built yet. */
  buckets: number[];
  /** null = never handed out since the stand was built. */
  entries: (Entry | null)[];
  count: number;
  freeList: number;
  freeCount: number;
  version: number;
};
export type Focus = {
  bucket?: number;
  entry?: number;
  /** Slots visited so far in this operation. */
  path?: number[];
  calc?: string;
  resizedFrom?: number;
  outcome?: "found" | "missing" | "added" | "error" | "done";
};
export type Frame = {
  state: DictState;
  caption: string;
  /** Index of the code line (operation) this frame belongs to. */
  line: number;
  looks: number;
  focus: Focus;
};
export type Op =
  | { op: "new"; capacity?: number }
  | { op: "add" | "tryAdd" | "set"; key: number; value: string }
  | {
      op: "tryGetValue" | "containsKey" | "get" | "getValueOrDefault";
      key: number;
    }
  | { op: "containsValue"; value: string }
  | { op: "remove"; key: number }
  | { op: "clear" | "count" | "enumerate" }
  | { op: "ensureCapacity"; capacity: number }
  | { op: "trimExcess"; capacity?: number };

export function empty(): DictState {
  // A fresh Dictionary never ran Initialize, so _freeList still holds its
  // default 0. It only means something once freeCount > 0.
  return {
    buckets: [],
    entries: [],
    count: 0,
    freeList: 0,
    freeCount: 0,
    version: 0,
  };
}
function clone(s: DictState): DictState {
  return {
    ...s,
    buckets: s.buckets.slice(),
    entries: s.entries.map((e) => (e ? { ...e } : null)),
  };
}
export const isLive = (e: Entry | null) => !!e && e.next >= -1;
export const countOf = (s: DictState) => s.count - s.freeCount;
const bucketOf = (s: DictState, hash: number) => (hash >>> 0) % s.buckets.length;
const q = (v: string | null) => (v === null ? "null" : `"${v}"`);

function initialize(s: DictState, capacity: number) {
  const size = getPrime(capacity);
  s.buckets = new Array(size).fill(0);
  s.entries = new Array(size).fill(null);
  s.freeList = -1;
  return size;
}
function resize(s: DictState, newSize: number) {
  const entries: (Entry | null)[] = new Array(newSize).fill(null);
  for (let i = 0; i < s.count; i++) entries[i] = s.entries[i] ? { ...s.entries[i]! } : null;
  s.buckets = new Array(newSize).fill(0);
  for (let i = 0; i < s.count; i++) {
    const e = entries[i];
    if (e && e.next >= -1) {
      const b = bucketOf(s, e.hashCode);
      e.next = s.buckets[b] - 1;
      s.buckets[b] = i + 1;
    }
  }
  s.entries = entries;
}

/** Code shown for an operation, before its result is known. */
export function codeFor(o: Op): string {
  switch (o.op) {
    case "new":
      return `var stand = new Dictionary<int, string>(${o.capacity ?? ""});`;
    case "add":
      return `stand.Add(${o.key}, "${o.value}");`;
    case "tryAdd":
      return `stand.TryAdd(${o.key}, "${o.value}");`;
    case "set":
      return `stand[${o.key}] = "${o.value}";`;
    case "get":
      return `var pair = stand[${o.key}];`;
    case "tryGetValue":
      return `stand.TryGetValue(${o.key}, out var pair);`;
    case "getValueOrDefault":
      return `stand.GetValueOrDefault(${o.key});`;
    case "containsKey":
      return `stand.ContainsKey(${o.key});`;
    case "containsValue":
      return `stand.ContainsValue("${o.value}");`;
    case "remove":
      return `stand.Remove(${o.key});`;
    case "clear":
      return `stand.Clear();`;
    case "count":
      return `var n = stand.Count;`;
    case "enumerate":
      return `foreach (var (token, pair) in stand) …`;
    case "ensureCapacity":
      return `stand.EnsureCapacity(${o.capacity});`;
    case "trimExcess":
      return `stand.TrimExcess(${o.capacity ?? ""});`;
  }
}

export type Run = { frames: Frame[]; state: DictState; result: string };

/**
 * Applies one operation and returns the frames that explain it.
 * `line` is the operation's position in the script (for code highlighting).
 */
export function apply(prev: DictState, o: Op, line = 0): Run {
  const s = clone(prev);
  const frames: Frame[] = [];
  let looks = 0;
  const push = (caption: string, focus: Focus = {}) =>
    frames.push({ state: clone(s), caption, line, looks, focus });

  // Walks a rack's chain the way FindValue/TryInsert/Remove do.
  const walk = (key: number) => {
    const b = bucketOf(s, key);
    const path: number[] = [];
    let i = s.buckets[b] - 1;
    let last = -1;
    push(
      `Token ${key} → rack ${key} % ${s.buckets.length} = ${b}.` +
        (i < 0 ? " That rack is empty." : ` Rack ${b} points to slot ${i}.`),
      { bucket: b, calc: `${key} % ${s.buckets.length} = ${b}`, path: [] },
    );
    while (i >= 0 && i < s.entries.length) {
      const e = s.entries[i]!;
      looks++;
      path.push(i);
      if (e.hashCode === key >>> 0 && e.key === key) {
        push(`Slot ${i} holds token ${key}. Found it after ${looks} look${looks > 1 ? "s" : ""}.`, {
          bucket: b,
          entry: i,
          path: path.slice(),
          outcome: "found",
        });
        return { b, i, last, path };
      }
      push(
        `Slot ${i} holds token ${e.key}, not ${key}.` +
          (e.next >= 0 ? ` Follow its next → slot ${e.next}.` : " End of this rack's chain."),
        { bucket: b, entry: i, path: path.slice() },
      );
      last = i;
      i = e.next;
    }
    return { b, i: -1, last, path };
  };

  let result = "";
  switch (o.op) {
    case "new": {
      Object.assign(s, empty());
      if (o.capacity && o.capacity > 0) {
        const size = initialize(s, o.capacity);
        push(
          `Asked for room for ${o.capacity}. The stand is built with ${size} racks: the smallest prime in .NET's table that is ≥ ${o.capacity}.`,
          { calc: `GetPrime(${o.capacity}) = ${size}`, outcome: "done" },
        );
      } else {
        push(
          "A new, empty dictionary. No racks are built yet; the first Add builds them.",
          { outcome: "done" },
        );
      }
      result = "";
      break;
    }
    case "add":
    case "tryAdd":
    case "set": {
      if (!s.buckets.length) {
        initialize(s, 0);
        push("First insert: the stand is built with 3 racks (GetPrime(0) = 3).", {
          calc: "GetPrime(0) = 3",
        });
      }
      const hit = walk(o.key);
      if (hit.i >= 0) {
        if (o.op === "set") {
          s.entries[hit.i]!.value = o.value;
          push(`The indexer overwrites slot ${hit.i}: token ${o.key} now holds "${o.value}". Count stays ${countOf(s)}.`, {
            bucket: hit.b,
            entry: hit.i,
            outcome: "done",
          });
        } else if (o.op === "add") {
          push(
            `ArgumentException: An item with the same key has already been added. Key: ${o.key}. Add never overwrites.`,
            { bucket: hit.b, entry: hit.i, outcome: "error" },
          );
          result = "ArgumentException";
        } else {
          push(`Token ${o.key} is taken, so TryAdd returns false and changes nothing.`, {
            bucket: hit.b,
            entry: hit.i,
            outcome: "found",
          });
          result = "false";
        }
        break;
      }
      let index: number;
      if (s.freeCount > 0) {
        index = s.freeList;
        s.freeList = START_OF_FREE_LIST - s.entries[index]!.next;
        s.freeCount--;
        push(`Slot ${index} was freed by an earlier Remove, so it is reused instead of a new one.`, {
          entry: index,
        });
      } else {
        if (s.count === s.entries.length) {
          const from = s.entries.length;
          const to = expandPrime(s.count);
          resize(s, to);
          push(
            `All ${from} slots are full. Build a bigger stand: ${to} racks (smallest prime ≥ 2 × ${from}) and re-rack every token.`,
            { resizedFrom: from, calc: `ExpandPrime(${from}) = ${to}` },
          );
        }
        index = s.count;
        s.count++;
      }
      const b = bucketOf(s, o.key);
      s.entries[index] = {
        hashCode: o.key >>> 0,
        next: s.buckets[b] - 1,
        key: o.key,
        value: o.value,
      };
      s.buckets[b] = index + 1;
      s.version++;
      const head = s.entries[index]!.next;
      push(
        `"${o.value}" goes into slot ${index}. Rack ${b} now points to slot ${index}` +
          (head >= 0 ? `, whose next is the old first slot ${head}.` : "."),
        { bucket: b, entry: index, outcome: "added" },
      );
      result = o.op === "tryAdd" ? "true" : "";
      break;
    }
    case "get":
    case "tryGetValue":
    case "containsKey":
    case "getValueOrDefault": {
      if (!s.buckets.length) {
        push("No racks exist yet, so nothing can be found.", { outcome: "missing" });
      }
      const hit: { i: number; b?: number } = s.buckets.length ? walk(o.key) : { i: -1 };
      const value = hit.i >= 0 ? s.entries[hit.i]!.value : null;
      if (o.op === "get") {
        result = hit.i >= 0 ? q(value) : "KeyNotFoundException";
        if (hit.i < 0)
          push(`KeyNotFoundException: The given key '${o.key}' was not present. Reading a missing key with [] throws.`, {
            bucket: hit.b,
            outcome: "error",
          });
      } else if (o.op === "tryGetValue") {
        result = hit.i >= 0 ? `true, pair = ${q(value)}` : "false, pair = null";
        if (hit.i < 0)
          push(`Not found: TryGetValue returns false and sets pair to its default (null).`, {
            bucket: hit.b,
            outcome: "missing",
          });
      } else if (o.op === "getValueOrDefault") {
        result = hit.i >= 0 ? q(value) : "null";
        if (hit.i < 0)
          push(`Not found: GetValueOrDefault returns default (null) and does not add the key.`, {
            bucket: hit.b,
            outcome: "missing",
          });
      } else {
        result = String(hit.i >= 0);
        if (hit.i < 0)
          push(`Not found after ${looks} look${looks === 1 ? "" : "s"}: ContainsKey returns false.`, {
            bucket: hit.b,
            outcome: "missing",
          });
      }
      break;
    }
    case "containsValue": {
      push(
        `Values have no rack number, so the attendant checks slot after slot: O(n).`,
        { path: [] },
      );
      const path: number[] = [];
      let found = false;
      for (let i = 0; i < s.count; i++) {
        const e = s.entries[i];
        if (!isLive(e)) continue;
        looks++;
        path.push(i);
        if (e!.value === o.value) {
          push(`Slot ${i} holds "${o.value}". Found after ${looks} looks.`, {
            entry: i,
            path: path.slice(),
            outcome: "found",
          });
          found = true;
          break;
        }
        push(`Slot ${i}: ${q(e!.value)}. Not it.`, { entry: i, path: path.slice() });
      }
      if (!found)
        push(`Checked all ${looks} pairs. "${o.value}" isn't here: false.`, {
          path,
          outcome: "missing",
        });
      result = String(found);
      break;
    }
    case "remove": {
      if (!s.buckets.length) {
        push("Nothing to remove: the stand isn't built yet. Remove returns false.", {
          outcome: "missing",
        });
        result = "false";
        break;
      }
      const hit = walk(o.key);
      if (hit.i < 0) {
        push(`Token ${o.key} isn't here. Remove returns false.`, {
          bucket: hit.b,
          outcome: "missing",
        });
        result = "false";
        break;
      }
      const e = s.entries[hit.i]!;
      if (hit.last < 0) s.buckets[hit.b] = e.next + 1;
      else s.entries[hit.last]!.next = e.next;
      e.next = START_OF_FREE_LIST - s.freeList;
      e.value = null;
      s.freeList = hit.i;
      s.freeCount++;
      push(
        `Slot ${hit.i} is unlinked from rack ${hit.b}'s chain and goes on the free list. Nothing else moves.`,
        { bucket: hit.b, entry: hit.i, outcome: "done" },
      );
      result = "true";
      break;
    }
    case "clear": {
      if (s.count > 0) {
        s.buckets.fill(0);
        for (let i = 0; i < s.count; i++) s.entries[i] = null;
        s.count = 0;
        s.freeList = -1;
        s.freeCount = 0;
      }
      push(
        `Every pair is handed back, but the stand keeps its ${s.entries.length} racks: Clear doesn't shrink capacity.`,
        { outcome: "done" },
      );
      break;
    }
    case "count": {
      push(
        `Count = slots handed out (${s.count}) − freed slots (${s.freeCount}) = ${countOf(s)}. Stored as fields, so O(1).`,
        { outcome: "done" },
      );
      result = String(countOf(s));
      break;
    }
    case "enumerate": {
      const path: number[] = [];
      const seen: string[] = [];
      for (let i = 0; i < s.count; i++) {
        const e = s.entries[i];
        if (!isLive(e)) continue;
        looks++;
        path.push(i);
        seen.push(`${e!.key}`);
        push(`foreach visits slot ${i}: token ${e!.key} → ${q(e!.value)}.`, {
          entry: i,
          path: path.slice(),
        });
      }
      push(
        `Done: slot order ${seen.join(", ") || "(empty)"}. That's slot order, not insertion order, so don't rely on it after a Remove.`,
        { path, outcome: "done" },
      );
      result = seen.join(", ");
      break;
    }
    case "ensureCapacity": {
      const current = s.entries.length;
      if (current >= o.capacity) {
        push(`Already room for ${current}. Nothing changes.`, { outcome: "done" });
        result = String(current);
        break;
      }
      s.version++;
      if (!s.buckets.length) {
        const size = initialize(s, o.capacity);
        push(`Builds ${size} racks up front (GetPrime(${o.capacity}) = ${size}).`, {
          calc: `GetPrime(${o.capacity}) = ${size}`,
          outcome: "done",
        });
        result = String(size);
        break;
      }
      const size = getPrime(o.capacity);
      resize(s, size);
      push(
        `Rebuilds to ${size} racks before the rush (GetPrime(${o.capacity}) = ${size}). Later Adds won't pay for a resize.`,
        { resizedFrom: current, calc: `GetPrime(${o.capacity}) = ${size}`, outcome: "done" },
      );
      result = String(size);
      break;
    }
    case "trimExcess": {
      const want = o.capacity ?? countOf(s);
      if (want < countOf(s)) {
        push(`ArgumentOutOfRangeException: capacity ${want} is less than Count ${countOf(s)}.`, {
          outcome: "error",
        });
        result = "ArgumentOutOfRangeException";
        break;
      }
      const size = getPrime(want);
      const current = s.entries.length;
      if (size >= current) {
        push(`GetPrime(${want}) = ${size} isn't smaller than ${current}. Nothing to trim.`, {
          outcome: "done",
        });
        break;
      }
      s.version++;
      const old = s.entries;
      const oldCount = s.count;
      initialize(s, size);
      let n = 0;
      for (let i = 0; i < oldCount; i++) {
        const e = old[i];
        if (!isLive(e)) continue;
        const b = bucketOf(s, e!.hashCode);
        s.entries[n] = { ...e!, next: s.buckets[b] - 1 };
        s.buckets[b] = n + 1;
        n++;
      }
      s.count = n;
      s.freeCount = 0;
      push(
        `Shrinks to ${size} racks (GetPrime(${want})) and packs live pairs into slots 0–${n - 1}; free slots vanish.`,
        { resizedFrom: current, calc: `GetPrime(${want}) = ${size}`, outcome: "done" },
      );
      break;
    }
  }
  return { frames, state: s, result };
}

/** Runs a whole script; frames from every operation in order. */
export function play(ops: Op[], start: DictState = empty()) {
  let state = start;
  const frames: Frame[] = [];
  const results: string[] = [];
  ops.forEach((o, line) => {
    const run = apply(state, o, line);
    frames.push(...run.frames);
    results.push(run.result);
    state = run.state;
  });
  return { frames, state, results };
}

/** The hero script: collision, resize, O(1) vs O(n), free-slot reuse. */
export const heroScript: Op[] = [
  { op: "new" },
  { op: "add", key: 21, value: "Kolhapuri" },
  { op: "add", key: 47, value: "Sandals" },
  { op: "add", key: 8, value: "Shoes" },
  { op: "add", key: 30, value: "Mojari" },
  { op: "tryGetValue", key: 47 },
  { op: "containsValue", value: "Mojari" },
  { op: "remove", key: 21 },
  { op: "add", key: 19, value: "Slippers" },
];
