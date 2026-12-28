export type Step = [
  number,
  string[],
  Record<string, unknown>,
  { from: number; to: number; why: string; part: number; total: number }?,
];
export function advance(
  steps: Step[],
  position: number,
  action: "over" | "out" | "continue",
  breaks: number[],
) {
  const depth = steps[position]?.[1].length ?? 0;
  for (let i = position + 1; i < steps.length; i++) {
    const [line, stack] = steps[i];
    if (
      action === "continue"
        ? breaks.includes(line)
        : action === "out"
          ? stack.length < depth
          : stack.length <= depth
    )
      return i;
  }
  return steps.length - 1;
}
export function validate(input: string, expected: string) {
  const args = JSON.parse("[" + input + "]");
  function check(v: unknown, depth: number) {
    if (depth > 10) throw Error("Use at most 10 levels of nested arrays.");
    if (Array.isArray(v)) v.forEach((x) => check(x, depth + 1));
    else if (v !== null && typeof v !== "string" && !Number.isSafeInteger(v))
      throw Error("Use integers, quoted strings, null and arrays as inputs.");
  }
  if (!args.length) throw Error("Enter at least one argument.");
  check(args, 0);
  if (expected.trim()) JSON.parse(expected);
}
