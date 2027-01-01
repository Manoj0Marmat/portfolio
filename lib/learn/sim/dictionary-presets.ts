// Scene presets for the Dictionary page. A member card's ▶ plays one: the ops
// before `from` run instantly as setup, then the player steps through the rest.
import { heroScript, type Op } from "./dictionary.ts";

export type Preset = { title: string; ops: Op[]; from: number };

const base: Op[] = [
  { op: "new" },
  { op: "add", key: 21, value: "Kolhapuri" },
  { op: "add", key: 47, value: "Sandals" },
];

export const DICTIONARY_PRESETS: Record<string, Preset> = {
  hero: { title: "The whole story", ops: heroScript, from: 0 },
  ctor: {
    title: "new Dictionary(5)",
    ops: [{ op: "new", capacity: 5 }, { op: "add", key: 12, value: "Kolhapuri" }],
    from: 0,
  },
  add: {
    title: "Add until it resizes",
    ops: [...base, { op: "add", key: 8, value: "Shoes" }, { op: "add", key: 30, value: "Mojari" }, { op: "add", key: 21, value: "Slippers" }],
    from: 1,
  },
  indexer: {
    title: "The indexer: overwrite, add, throw",
    ops: [...base, { op: "set", key: 21, value: "Mojari" }, { op: "set", key: 5, value: "Shoes" }, { op: "get", key: 99 }],
    from: 3,
  },
  tryadd: {
    title: "TryAdd never throws",
    ops: [...base, { op: "tryAdd", key: 21, value: "Shoes" }, { op: "tryAdd", key: 5, value: "Shoes" }],
    from: 3,
  },
  trygetvalue: {
    title: "One walk, value in hand",
    ops: [...base, { op: "add", key: 8, value: "Shoes" }, { op: "tryGetValue", key: 47 }, { op: "tryGetValue", key: 99 }],
    from: 4,
  },
  containskey: {
    title: "ContainsKey",
    ops: [...base, { op: "containsKey", key: 47 }, { op: "containsKey", key: 5 }],
    from: 3,
  },
  containsvalue: {
    title: "ContainsValue checks every slot",
    ops: [...base, { op: "add", key: 8, value: "Shoes" }, { op: "containsValue", value: "Shoes" }, { op: "containsValue", value: "Mojari" }],
    from: 4,
  },
  getvalueordefault: {
    title: "GetValueOrDefault",
    ops: [...base, { op: "getValueOrDefault", key: 21 }, { op: "getValueOrDefault", key: 99 }],
    from: 3,
  },
  count: {
    title: "Count is a subtraction",
    ops: [...base, { op: "remove", key: 21 }, { op: "count" }],
    from: 3,
  },
  remove: {
    title: "Remove frees a slot; the next Add reuses it",
    ops: [...base, { op: "add", key: 8, value: "Shoes" }, { op: "remove", key: 47 }, { op: "add", key: 19, value: "Slippers" }],
    from: 4,
  },
  clear: {
    title: "Clear keeps the racks",
    ops: [...base, { op: "clear" }, { op: "count" }],
    from: 3,
  },
  capacity: {
    title: "Capacity jumps 3 → 7",
    ops: [{ op: "new" }, { op: "add", key: 1, value: "a" }, { op: "add", key: 2, value: "b" }, { op: "add", key: 3, value: "c" }, { op: "add", key: 4, value: "d" }],
    from: 1,
  },
  ensurecapacity: {
    title: "EnsureCapacity before the rush",
    ops: [{ op: "new" }, { op: "add", key: 21, value: "Kolhapuri" }, { op: "ensureCapacity", capacity: 10 }, { op: "add", key: 47, value: "Sandals" }],
    from: 2,
  },
  trimexcess: {
    title: "TrimExcess packs it back",
    ops: [{ op: "new", capacity: 10 }, { op: "add", key: 21, value: "Kolhapuri" }, { op: "add", key: 47, value: "Sandals" }, { op: "trimExcess" }],
    from: 3,
  },
  enumerate: {
    title: "foreach walks slots, not arrival order",
    ops: [...base, { op: "add", key: 8, value: "Shoes" }, { op: "remove", key: 21 }, { op: "add", key: 19, value: "Slippers" }, { op: "enumerate" }],
    from: 6,
  },
};
