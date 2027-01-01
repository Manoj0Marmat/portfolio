// Shape of every Code Katta topic. Content modules are typed with `satisfies
// Topic`; tests/learn-content.test.mjs also parses them with these schemas, so
// a malformed topic fails the test suite before it can reach the site.
import { z } from "zod";

const text = z.string().trim().min(1);
const anchor = z.string().regex(/^[a-z0-9-]+$/);
/** Same key format as the DevQuest engine, so drill ids can be scheduled by it. */
const cardId = z.string().regex(/^[a-zA-Z0-9-]{1,100}$/);
const level = z.union([z.literal(0), z.literal(1), z.literal(2)]);

export const trackSchema = z.enum(["csharp", "sql"]);
export const tierSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);

/** English, Marathi and Hindi names, with a romanised reading for each. */
export const termsSchema = z.object({
  en: text,
  mr: text,
  mrRoman: text,
  hi: text,
  hiRoman: text,
});

export const sourceSchema = z.object({ label: text, url: z.url() });

export const exampleSchema = z.object({
  lang: z.enum(["cs", "sql"]),
  code: text,
  /** C#: exact console output, proven by tests/learn-examples. SQL: omitted, results come from verified/tsql. */
  output: z.string().optional(),
  /** C# declarations placed outside the method (records, helpers). */
  prelude: z.string().optional(),
});

export const memberSchema = z.object({
  id: anchor,
  name: text,
  /** Reflected member names this card covers. Defaults to [name]; ".ctor" for constructors. */
  api: z.array(text).optional(),
  /** "Type.Member" for static/extension members declared on another type. */
  from: z.string().optional(),
  kind: z.enum([
    "ctor",
    "property",
    "indexer",
    "method",
    "extension",
    "clause",
    "operator",
    "algorithm",
    "concept",
  ]),
  /** Shown instead of reflected overloads (SQL syntax, or a hand-picked form). */
  signature: z.string().optional(),
  does: text,
  cost: text,
  tier: tierSchema,
  since: text,
  example: exampleSchema.optional(),
  /** Scene preset played by the card's ▶ button. */
  demo: z.string().optional(),
  gotcha: z.string().optional(),
  /** Ids of entries in the topic's performance lens. */
  patterns: z.array(anchor).optional(),
  /** Matching card in the studio's syntax trainer (lessons.ts). */
  lesson: z.string().optional(),
});

export const storySchema = z.object({
  title: text,
  people: text,
  year: text,
  place: text,
  problem: text,
  aha: text,
  /** How the original idea shows up in today's implementation. */
  today: text,
  parallel: z
    .object({ title: text, text, sources: z.array(sourceSchema).min(1) })
    .optional(),
  sources: z.array(sourceSchema).min(1),
});

export const signalSchema = z.object({
  phrase: text,
  /** Lower-case words or phrases the Signal Finder looks for. */
  match: z.array(text).min(1),
  think: text,
  why: text,
  member: anchor.optional(),
});

export const patternSchema = z.object({
  id: anchor,
  name: text,
  symptom: text,
  bad: text,
  good: text,
  why: text,
  numbers: z.string().optional(),
});

const drillBase = { id: cardId, prompt: text, why: text, level };
export const drillSchema = z.discriminatedUnion("kind", [
  z.object({
    ...drillBase,
    kind: z.literal("recall"),
    lang: z.enum(["cs", "sql"]),
    answer: text,
    /** Other answers that also count. */
    accept: z.array(text).optional(),
    member: anchor.optional(),
  }),
  z.object({
    ...drillBase,
    kind: z.literal("predict"),
    lang: z.enum(["cs", "sql"]),
    code: text,
    answer: text,
    options: z.array(text).min(2),
  }),
  z.object({
    ...drillBase,
    kind: z.literal("tool"),
    answer: text,
    options: z.array(text).min(2),
  }),
  z.object({
    ...drillBase,
    kind: z.literal("spot"),
    lang: z.enum(["cs", "sql"]),
    code: text,
    /** 0-based index of the faulty line. */
    line: z.int().nonnegative(),
    pattern: text,
  }),
]);

export const topicSchema = z.object({
  track: trackSchema,
  slug: anchor,
  title: text,
  short: text,
  /** Reflected type (key in lib/learn/api/dotnet.json) whose members must all be covered. */
  apiType: z.string().optional(),
  oneLiner: text,
  terms: termsSchema,
  tier: tierSchema,
  bigO: z.array(z.object({ op: text, cost: text, note: z.string().optional() })).min(1),
  scene: z.object({ id: text, name: text, intro: text }),
  rules: z.array(text).min(3).max(5),
  story: storySchema,
  groups: z
    .array(z.object({ name: text, intro: z.string().optional(), members: z.array(memberSchema).min(1) }))
    .min(1),
  interview: z.object({
    signals: z.array(signalSchema).min(1),
    problems: z.array(z.object({ name: text, idea: text })).min(1),
    followUps: z.array(z.object({ q: text, a: text })).min(1),
  }),
  perf: z.array(patternSchema).min(1),
  compare: z.object({
    caption: text,
    columns: z.array(text).min(2),
    rows: z.array(z.array(z.string())).min(2),
  }),
  findIt: z
    .array(
      z.object({
        title: text,
        text,
        code: z.string().optional(),
        lang: z.enum(["cs", "sql"]).optional(),
        /** C#: printed output, proven by tests/learn-examples like member examples. */
        output: z.string().optional(),
        link: sourceSchema.optional(),
      }),
    )
    .min(1),
  takeaway: z.object({ justUse: text, cto: z.tuple([text, text, text]) }),
  drills: z.array(drillSchema).min(4),
  /** SQL topics: tables + rows every example runs against. */
  sqlSetup: z.string().optional(),
});

export type Track = z.infer<typeof trackSchema>;
export type Terms = z.infer<typeof termsSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type Example = z.infer<typeof exampleSchema>;
export type Member = z.infer<typeof memberSchema>;
export type Story = z.infer<typeof storySchema>;
export type Signal = z.infer<typeof signalSchema>;
export type Pattern = z.infer<typeof patternSchema>;
export type Drill = z.infer<typeof drillSchema>;
export type Topic = z.infer<typeof topicSchema>;
