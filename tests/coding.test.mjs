import test from "node:test";
import assert from "node:assert/strict";
import { stateSchema, saveSchema } from "../app/(admin)/admin/studio/model.ts";
import {
  emptyDraft,
  sameOutput,
  kit,
  contract,
} from "../app/(admin)/admin/studio/practice-kit.ts";

test("old progress survives upgrade and drafts survive a JSON round trip", () => {
  const state = stateSchema.parse({
    done: { "0-0-1": "done" },
    notes: { "0-0-1": "memo" },
    passed: {},
    proof: {},
    ratings: {},
    jobs: "job",
    resumes: [
      { name: "Test", label: "Test", role: "Test", contact: "", sections: [] },
    ],
  });
  assert.equal(state.notes["0-0-1"], "memo");
  assert.deepEqual(state.drafts, {});
  state.drafts[3] = {
    ...emptyDraft(),
    code: "// saved",
    previous: "// earlier",
  };
  state.mockAnswers[2] = "answer";
  state.currentProblem = 3;
  const input = { revision: 5, state };
  assert.deepEqual(saveSchema.parse(JSON.parse(JSON.stringify(input))), input);
});
test("case checker respects order, type and duplicates", () => {
  assert.ok(sameOutput(0, "[1, 0]", "[0,1]"));
  assert.ok(!sameOutput(6, "[1, 0]", "[0,1]"));
  assert.ok(!sameOutput(13, "[1]", "[1,1]"));
  assert.ok(sameOutput(18, "[[1,0],[0,1]]", "[[0,1],[1,0]]"));
  assert.ok(!sameOutput(3, "1", "true"));
  assert.ok(!sameOutput(1, "", "0"));
});
test("test export omits the reference code", () => {
  const ex = {
    solutions: [["", "", "", "static int Sample1(int x)\n{ return 123456; }"]],
    cases: [["1", "1", ""]],
  };
  assert.equal(contract(2, ex), "static int Solve(int x)");
  const program = kit(2, ex, "static int Solve(int x) => x;");
  assert.ok(!program.includes("123456"));
  assert.ok(program.includes("Check(1, Solve(1)"));
});
