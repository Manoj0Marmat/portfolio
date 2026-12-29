import { test } from "node:test";
import assert from "node:assert/strict";
import { lifecycle } from "../sql-dev/lifecycle.ts";
import { setTimeout as wait } from "node:timers/promises";
test("SQL container starts on demand, is reused and stops when idle", async () => {
  let opened = 0,
    closed = 0;
  const lab = lifecycle(
    async () => ++opened,
    async () => {
      closed++;
    },
    25,
  );
  assert.equal(lab.status(), "Stopped");
  assert.equal(await lab.use(async (id) => id), 1);
  assert.equal(await lab.use(async (id) => id), 1);
  assert.equal(lab.status(), "Ready");
  await wait(75);
  assert.equal(closed, 1);
  assert.equal(lab.status(), "Stopped");
  assert.equal(await lab.use(async (id) => id), 2);
  await lab.stop();
  await lab.stop();
  assert.equal(closed, 2);
});
test("A busy SQL workspace cannot be stopped mid-query or run overlapping queries", async () => {
  const lab = lifecycle(
    async () => 1,
    async () => {},
    15,
  );
  await lab.use(async () => {
    assert.equal(lab.status(), "Busy");
    await assert.rejects(lab.use(async () => 0));
    await assert.rejects(lab.stop());
    await wait(40);
    assert.equal(lab.status(), "Busy");
  });
  await lab.stop();
});
test("Startup and cleanup failures allow recovery", async () => {
  let starts = 0,
    stops = 0;
  const lab = lifecycle(
    async () => {
      if (++starts === 1) throw Error("offline");
      return 5;
    },
    async () => {
      if (++stops === 1) throw Error("busy");
    },
  );
  await assert.rejects(lab.use(async () => 0));
  assert.equal(lab.status(), "Stopped");
  await assert.rejects(
    lab.use(async () => {
      throw Error("query error");
    }),
  );
  await assert.rejects(lab.stop());
  assert.equal(lab.status(), "Ready");
  await lab.stop();
  assert.equal(lab.status(), "Stopped");
});
