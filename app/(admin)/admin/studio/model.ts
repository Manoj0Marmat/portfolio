import { questSchema } from "./devquest/engine.ts";
import { z } from "zod";

const text = z.string().max(16000);
const keys = z.record(z.string().regex(/^[0-9-]{1,12}$/), text);
const week = z.object({
  title: text,
  q: z.array(z.int().min(1).max(140)).length(5),
  p: z.array(z.int().min(2).max(28)).length(5),
  tasks: z.array(text).length(5),
  gate: text,
  job: text,
});
export const exercise = z.object({
  num: z.int(),
  title: text,
  prompt: text,
  example: text,
  legend: text,
  cases: z.array(z.tuple([text, text, text])).length(6),
  solutions: z.array(z.tuple([text, text, text, text])).length(3),
});
const resume = z.object({
  label: text,
  name: text,
  role: text,
  contact: text,
  sections: z.array(z.object({ title: text, body: text })).max(30),
});
export const librarySchema = z.object({
  weeks: z.array(week).length(24),
  cards: z
    .array(z.tuple([z.int(), z.int(), text, text, text]))
    .length(140)
    .refine((cards) => cards.every(([n], i) => n === i + 1)),
  exercises: z.array(exercise).length(27),
});
export const progressSchema = z.object({
  done: keys,
  notes: keys,
  proof: keys,
  passed: keys,
  jobs: z.string().max(80000),
});
const problemId = z.string().regex(/^([0-9]|1[0-9]|2[0-6])$/);
const debugSettings = z.object({
  selected: z.int().min(0).max(6),
  input: z.string().max(4096),
  expected: z.string().max(1024),
  breaks: z.array(z.int().positive()).max(100),
  watches: z.string().max(256),
  checkpoint: z.int().min(0).max(1500),
  notes: z
    .array(
      z.object({
        text: z.string().max(1200),
        category: z.string().max(60),
        input: z.string().max(4096),
        day: z.int(),
        stage: z.int().min(0).max(3),
      }),
    )
    .max(12),
  failure: z
    .object({
      input: z.string().max(4096),
      actual: z.string().max(512),
      expected: z.string().max(1024),
    })
    .optional(),
});
export type DebugSettings = z.infer<typeof debugSettings>;
const codingDraft = z.object({
  debug: debugSettings.optional(),
  code: text,
  previous: text.optional(),
  verdict: z.array(z.string().max(512)).length(6).optional(),
  attempts: z.int().nonnegative(),
  solved: z.boolean(),
  modified: z.int().nonnegative(),
  reviewed: z.boolean(),
  answers: z.array(z.string().max(512)).length(6),
});
export type Draft = z.infer<typeof codingDraft>;
export const stateSchema = progressSchema.extend({
  sqlEngine: z.enum(["azure", "sqlite"]).optional(),
  playground: z
    .object({ azure: text.optional(), sqlite: text.optional() })
    .optional(),
  azureDrafts: z.record(problemId, codingDraft).optional(),
  quest: questSchema.optional(),
  drafts: z.record(problemId, codingDraft).default({}),
  lastCs: z.int().min(0).max(20).optional(),
  lastSql: z.int().min(21).max(26).optional(),
  syntax: z
    .object({
      language: z.enum(["cs", "sql"]),
      cs: z.string().max(80),
      sql: z.string().max(80),
      editors: z
        .record(
          z.string().regex(/^(cs|sql)-[a-z0-9-]{1,70}$/),
          z.object({
            azureExample: text.optional(),
            azureTask: text.optional(),
            example: text.optional(),
            task: text.optional(),
            input: z.string().max(1000).optional(),
          }),
        )
        .optional(),
      reviews: z.record(
        z.string().regex(/^(cs|sql)-[a-z0-9-]{1,70}$/),
        z.object({
          stage: z.int().min(0).max(5),
          due: z.int().nonnegative(),
          star: z.boolean(),
        }),
      ),
    })
    .optional(),
  currentProblem: z.int().min(0).max(26).default(0),
  mockAnswers: z
    .record(z.string().regex(/^\d{1,3}$/), z.string().max(4000))
    .default({}),
  lastQuestion: z.int().min(1).max(140).default(1),
  resumes: z.array(resume).min(1).max(30),
  ratings: z.record(
    z.string().regex(/^\d{1,3}$/),
    z.object({
      grade: z.int().min(0).max(2),
      due: z.int().nonnegative(),
      stage: z.int().min(0).max(4),
    }),
  ),
});
export const packSchema = z.object({
  library: librarySchema,
  state: stateSchema,
});
export const saveSchema = z.object({
  revision: z.int().nonnegative(),
  state: stateSchema,
  library: librarySchema.optional(),
});
export type Pack = z.infer<typeof packSchema>;
export type State = Pack["state"];
export type Resume = State["resumes"][number];
export type Exercise = Pack["library"]["exercises"][number];
export type Card = Pack["library"]["cards"][number];
export function count(s: State, w: number) {
  return Array.from(
    { length: 15 },
    (_, i) => s.done[w + "-" + Math.floor(i / 3) + "-" + (i % 3)],
  ).filter(Boolean).length;
}
export function next(s: State) {
  for (let w = 0; w < 24; w++) {
    for (let i = 0; i < 15; i++) {
      const d = Math.floor(i / 3),
        b = i % 3;
      if (!s.done[w + "-" + d + "-" + b]) return { w, d, b };
    }
    if (!s.passed[w] || !s.proof[w]?.trim()) return { w, d: 4, b: 3 };
  }
  return { w: 23, d: 4, b: 4 };
}
export function score(s: State, n: number, grade: number, now: number) {
  const stage = s.ratings[n]?.stage ?? 0;
  const days = grade === 2 ? [1, 3, 7, 14, 30][stage] : grade;
  return {
    ...s,
    ratings: {
      ...s.ratings,
      [n]: {
        grade,
        stage: grade === 2 ? Math.min(stage + 1, 4) : 0,
        due: now + days * 86400000,
      },
    },
  };
}
