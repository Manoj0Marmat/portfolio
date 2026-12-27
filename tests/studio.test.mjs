import test from "node:test";
import assert from "node:assert/strict";
import {
  next,
  count,
  score,
  saveSchema,
} from "../app/(admin)/admin/studio/model.ts";
import { makePdf, makeWord } from "../app/(admin)/admin/studio/exports.ts";
import { PDFDocument } from "pdf-lib";

const draft = {
  name: "Example Candidate",
  role: "Engineer",
  label: "Test",
  contact: "example@example.org",
  sections: [{ title: "SKILLS", body: "Testing" }],
};
function blank() {
  return {
    done: {},
    notes: {},
    proof: {},
    passed: {},
    ratings: {},
    jobs: "",
    resumes: [draft],
  };
}
test("resume the first unfinished block and require weekly evidence", () => {
  const s = blank();
  assert.deepEqual(next(s), { w: 0, d: 0, b: 0 });
  for (let w = 0; w < 24; w++) {
    for (let i = 0; i < 15; i++)
      s.done[[w, Math.floor(i / 3), i % 3].join("-")] = "done";
    assert.equal(count(s, w), 15);
    assert.deepEqual(next(s), { w, d: 4, b: 3 });
    s.passed[w] = "yes";
    assert.equal(next(s).b, 3);
    s.proof[w] = "test evidence";
  }
  assert.equal(next(s).b, 4);
  delete s.done["2-3-1"];
  assert.deepEqual(next(s), { w: 2, d: 3, b: 1 });
});
test("independent recall advances intervals, misses reset", () => {
  let s = blank();
  for (const d of [1, 3, 7, 14, 30, 30]) {
    s = score(s, 1, 2, 0);
    assert.equal(s.ratings[1].due, d * 86400000);
  }
  assert.equal(score(s, 1, 0, 0).ratings[1].due, 0);
});
test("validate changes and bound drafts", () => {
  assert.ok(saveSchema.safeParse({ revision: 1, state: blank() }).success);
  assert.ok(!saveSchema.safeParse({ revision: -1, state: blank() }).success);
  assert.ok(
    !saveSchema.safeParse({ revision: 1, state: { ...blank(), resumes: [] } })
      .success,
  );
});
test("download formats", async () => {
  const pdf = await PDFDocument.load(
    await (await makePdf(draft)).arrayBuffer(),
  );
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(await (await makeWord(draft)).slice(0, 2).text(), "PK");
});
