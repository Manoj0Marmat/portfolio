"use client";

import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  codeFor,
  countOf,
  isLive,
  play,
  type DictState,
  type Frame,
  type Op,
} from "@/lib/learn/sim/dictionary";
import { DICTIONARY_PRESETS, type Preset } from "@/lib/learn/sim/dictionary-presets";
import { ChappalPair, WarliPerson } from "../figures/Warli";
import { CodeRunner } from "../player/CodeRunner";
import { Controls } from "../player/Controls";
import { usePlayer } from "../player/usePlayer";

const PAIRS = ["Kolhapuri", "Sandals", "Shoes", "Mojari", "Slippers", "Hawai chappal"];

function chainOf(s: DictState, bucket: number) {
  const out: number[] = [];
  for (let i = s.buckets[bucket] - 1; i >= 0 && out.length <= s.entries.length; i = s.entries[i]!.next) out.push(i);
  return out;
}
function freeSlots(s: DictState) {
  const out: number[] = [];
  for (let i = s.freeList, n = 0; n < s.freeCount && i >= 0; n++) {
    out.push(i);
    i = -3 - s.entries[i]!.next;
  }
  return out;
}

/** The desi view: racks are buckets, each rack holds its chain of pairs. */
function ChappalStand({ frame }: { frame: Frame }) {
  const { state: s, focus } = frame;
  const racks = s.buckets.length;
  const free = freeSlots(s);
  const scroller = useRef<HTMLDivElement>(null);
  // On narrow screens the stand scrolls sideways: keep the busy rack centred.
  useEffect(() => {
    const box = scroller.current;
    const rack = box?.querySelector<HTMLElement>(`[data-rack="${focus.bucket}"]`);
    if (!box || !rack || box.scrollWidth <= box.clientWidth) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: rack.offsetLeft - (box.clientWidth - rack.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [focus.bucket, racks]);
  return (
    <div className="stage min-w-0 p-3 sm:p-4">
      <div className="mb-3 flex min-h-9 flex-wrap items-center gap-2">
        {focus.calc ? <span className="slate">{focus.calc}</span> : null}
        {focus.resizedFrom !== undefined ? (
          <span className="chip border-accent text-accent">
            {focus.resizedFrom} → {racks} racks
          </span>
        ) : null}
        <span className="chip ml-auto font-mono text-xs">
          looks <strong className="tabular-nums text-accent">{frame.looks}</strong>
        </span>
      </div>
      {racks === 0 ? (
        <div className="flex min-h-40 items-center gap-4 px-2 text-muted">
          <WarliPerson height={56} className="text-foreground" />
          <p>No racks are built yet. The first Add builds three.</p>
        </div>
      ) : (
        <motion.div ref={scroller} layoutScroll className="scroll-x relative pb-1" data-lenis-prevent>
          <div className="racks" style={{ gridTemplateColumns: `repeat(${racks}, minmax(4.2rem, 1fr))` }}>
            {Array.from({ length: racks }, (_, b) => (
              <div key={b} data-rack={b} className={`rack ${focus.bucket === b ? "on" : ""}`}>
                <span className="rack-label">rack {b}</span>
                {chainOf(s, b).map((i) => {
                  const e = s.entries[i]!;
                  const visited = focus.path?.includes(i);
                  const on = focus.entry === i;
                  return (
                    <motion.div
                      layout
                      layoutId={`pair-${i}-${e.key}`}
                      key={`${i}-${e.key}`}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className={`pair ${visited ? "visited" : ""} ${on ? (focus.outcome === "found" ? "found" : "on") : ""}`}
                    >
                      <ChappalPair size={24} className="text-accent" />
                      <span className="token">{e.key}</span>
                      <span className="max-w-full truncate text-muted">{e.value}</span>
                    </motion.div>
                  );
                })}
                <div className="mt-auto flex h-12 items-end justify-center">
                  {focus.bucket === b ? (
                    <motion.div layoutId="attendant" transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                      <WarliPerson height={44} pose="point" className="text-foreground" title="The attendant" />
                    </motion.div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
      {free.length ? (
        <p className="mt-3 text-sm text-muted">
          Freed slots waiting for reuse: <span className="font-mono text-foreground">{free.join(" → ")}</span>
        </p>
      ) : null}
    </div>
  );
}

/** The computer view: the private arrays and fields of the real Dictionary. */
function BucketsView({ frame }: { frame: Frame }) {
  const { state: s, focus } = frame;
  const stat = (k: string, v: string | number) => (
    <span className="chip font-mono text-xs">
      <span className="text-muted">{k}</span> {v}
    </span>
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {stat("Count", countOf(s))}
        {stat("Capacity", s.entries.length)}
        {stat("_count", s.count)}
        {stat("_freeList", s.freeCount ? s.freeList : "–")}
        {stat("_freeCount", s.freeCount)}
        {stat("_version", s.version)}
      </div>
      <div className="scroll-x" data-lenis-prevent>
        <p className="mb-1 font-mono text-xs text-muted">int[] _buckets · 1-based slot numbers, 0 = empty</p>
        <div className="cells">
          {s.buckets.length === 0 ? <span className="cell empty">null</span> : null}
          {s.buckets.map((v, b) => (
            <div key={b} className={`cell ${focus.bucket === b ? "on" : ""} ${v === 0 ? "empty" : ""}`}>
              <span className="idx">[{b}]</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="scroll-x" data-lenis-prevent>
        <p className="mb-1 font-mono text-xs text-muted">Entry[] _entries · hashCode, next, key, value</p>
        <div className="cells">
          {s.entries.length === 0 ? <span className="cell empty">null</span> : null}
          {s.entries.map((e, i) => {
            const live = isLive(e);
            const cls = `cell wide ${focus.entry === i ? "on" : ""} ${e && !live ? "free" : ""} ${!e ? "empty" : ""}`;
            return (
              <div key={i} className={cls}>
                <span className="idx text-center">[{i}]</span>
                {!e ? (
                  <span className="text-center">unused</span>
                ) : live ? (
                  <>
                    <span>h {e.hashCode}</span>
                    <span>next {e.next}</span>
                    <span className="truncate">
                      {e.key} → {e.value}
                    </span>
                  </>
                ) : (
                  <>
                    <span>free</span>
                    <span>next {e.next}</span>
                    <span className="text-muted">→ {-3 - e.next === -1 ? "end" : `slot ${-3 - e.next}`}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const HERO_FRAMES = play(DICTIONARY_PRESETS.hero.ops).frames.length;

export function DictionaryStage() {
  const [script, setScript] = useState<Preset>(DICTIONARY_PRESETS.hero);
  const run = useMemo(() => play(script.ops), [script]);
  // At rest the stage shows the finished story, complete with every result; Play restarts it.
  const p = usePlayer(run.frames.length, 1500, HERO_FRAMES - 1);
  const { jump } = p;
  const [token, setToken] = useState(33);
  const [pair, setPair] = useState(PAIRS[4]);

  /** Loads a script and jumps to the first frame of its `from` operation. */
  const load = useCallback(
    (next: Preset, autoplay: boolean) => {
      const start = play(next.ops).frames.findIndex((f) => f.line >= next.from);
      setScript(next);
      jump(start < 0 ? 0 : start, autoplay);
    },
    [jump],
  );

  useEffect(() => {
    const onDemo = (e: Event) => {
      const preset = DICTIONARY_PRESETS[(e as CustomEvent<string>).detail];
      if (preset) load({ ...preset }, true);
    };
    window.addEventListener("learn:demo", onDemo);
    return () => window.removeEventListener("learn:demo", onDemo);
  }, [load]);

  const frame = run.frames[p.index];
  const lastFrameOf = (line: number) => run.frames.findLastIndex((f) => f.line === line);
  const append = (o: Op) => load({ title: "Your script", ops: [...script.ops, o], from: script.ops.length }, true);
  const key = Number.isFinite(token) ? Math.trunc(token) : 0;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div
          className="space-y-4 outline-none"
          tabIndex={0}
          onKeyDown={p.onKeyDown}
          aria-label="Dictionary animation. Space plays or pauses, arrow keys step."
          data-learn-quiet
        >
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Desi view · {script.title}</p>
          {/* The scene and the code it runs stay on screen together: side by side
              on wide screens, stacked (code kept short and scrolled) on phones. */}
          {/* minmax(0, …) columns let the stand scroll inside its box on phones
              instead of growing the grid past the screen. */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <ChappalStand frame={frame} />
            <CodeRunner
              title="The C# being run"
              blocks={[
                {
                  label: "C#",
                  lang: "cs",
                  current: frame.line,
                  onPick: (i) => p.go(run.frames.findIndex((f) => f.line === i)),
                  lines: script.ops.map((o, i) => ({
                    text: codeFor(o),
                    note: p.index >= lastFrameOf(i) && run.results[i] ? run.results[i] : undefined,
                  })),
                },
              ]}
            />
          </div>
          <p className="caption" data-outcome={frame.focus.outcome} aria-live="polite">
            {frame.caption}
          </p>
          <Controls p={p} />

          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            <details className="panel min-w-0 p-3 sm:p-4" open>
              <summary className="cursor-pointer font-mono text-xs uppercase tracking-widest text-muted">
                Computer view · what .NET keeps in memory
              </summary>
              <div className="mt-3">
                <BucketsView frame={frame} />
              </div>
            </details>
            <div className="min-w-0">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted">Try your own</p>
              <div className="panel space-y-3 p-3">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="text-sm" htmlFor="dict-token">
                    <span className="mb-1 block text-muted">Token (key)</span>
                    <input
                      id="dict-token"
                      type="number"
                      inputMode="numeric"
                      min={-999}
                      max={999}
                      value={Number.isFinite(token) ? token : ""}
                      onChange={(e) => setToken(e.target.valueAsNumber)}
                      className="notepad w-28"
                    />
                  </label>
                  <label className="text-sm" htmlFor="dict-pair">
                    <span className="mb-1 block text-muted">Pair (value)</span>
                    <select id="dict-pair" value={pair} onChange={(e) => setPair(e.target.value)} className="notepad">
                      {PAIRS.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["Add", { op: "add", key, value: pair }],
                    ["TryAdd", { op: "tryAdd", key, value: pair }],
                    ["[key] =", { op: "set", key, value: pair }],
                    ["TryGetValue", { op: "tryGetValue", key }],
                    ["ContainsKey", { op: "containsKey", key }],
                    ["[key]", { op: "get", key }],
                    ["Remove", { op: "remove", key }],
                    ["ContainsValue", { op: "containsValue", value: pair }],
                    ["Count", { op: "count" }],
                    ["foreach", { op: "enumerate" }],
                    ["EnsureCapacity(20)", { op: "ensureCapacity", capacity: 20 }],
                    ["TrimExcess", { op: "trimExcess" }],
                    ["Clear", { op: "clear" }],
                  ].map(([label, o]) => (
                    <button key={label as string} type="button" className="ctrl min-h-9 font-mono text-xs" onClick={() => append(o as Op)}>
                      {label as string}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button type="button" className="ctrl min-h-9 text-xs" onClick={() => load(DICTIONARY_PRESETS.hero, false)}>
                    Reset to the story
                  </button>
                  <button
                    type="button"
                    className="ctrl min-h-9 text-xs"
                    onClick={() => load({ title: "Your script", ops: [{ op: "new" }], from: 0 }, false)}
                  >
                    Start empty
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
