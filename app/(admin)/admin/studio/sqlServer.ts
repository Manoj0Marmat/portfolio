import type { Lesson } from "./lessons";
import { practice } from "./syntaxPractice.ts";

export type SqlSet = {
  columns: string[];
  rows: (string | number | boolean | null)[][];
};
export function nativeLesson(card: Lesson) {
  const base = practice(card);
  const schema = base.setup
    .replace("WITH RECURSIVE", ";WITH")
    .replaceAll(" TEXT", " nvarchar(100)")
    .replaceAll("CreatedAt nvarchar(100)", "CreatedAt date")
    .replaceAll("ShippedAt nvarchar(100)", "ShippedAt date")
    .replaceAll("Amount INT", "Amount decimal(12,2)");
  const names = Array.from(schema.matchAll(/CREATE TABLE (\w+)/g), (m) => m[1]);
  const temp = (source: string) =>
    names.reduce(
      (v, t) => v.replace(new RegExp("\\b" + t + "\\b", "g"), "#" + t),
      source,
    );
  return {
    ...base,
    setup: temp(schema),
    code: temp(card.before + card.answer + card.after),
    adapted: false,
    task:
      card.id === "sql-string-split"
        ? "Split red,green,blue and order the values by ordinal. Return only value."
        : base.task,
  };
}
export function renderSets(sets: SqlSet[]) {
  const values = sets.map((s) =>
    s.rows.map((row) =>
      row.map((v) => (v === null ? "NULL" : String(v))).join("   |   "),
    ),
  );
  const output =
    sets
      .map((s, i) =>
        [s.columns.join("   |   "), ...values[i], s.rows.length + " rows"].join(
          "\n",
        ),
      )
      .join("\n\n") || "Statements completed. Use SELECT to inspect the rows.";
  return { values, output };
}
export function judgeRows(index: number, sets: SqlSet[]) {
  if (sets.length !== 1) throw Error("Return exactly one result set per case.");
  const result = sets[0].rows.map((row) => {
    const values = row.map((v, i) => {
      if (
        index === 25 &&
        [1, 2].includes(i) &&
        typeof v === "string" &&
        /^2025-01-\d\d(?:T.*)?$/.test(v)
      )
        return Number(v.slice(8, 10));
      return v;
    });
    return [23, 26].includes(index) && values.length === 1 ? values[0] : values;
  });
  const json = JSON.stringify(result);
  if (json.length > 512)
    throw Error(
      "Result too large for this exercise. Check the columns and filters.",
    );
  return json;
}
