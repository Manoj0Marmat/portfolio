import assert from "node:assert/strict";
import { catalog } from "../app/(admin)/admin/studio/lessons";
import { nativeLesson } from "../app/(admin)/admin/studio/sqlServer";
import { execute, engine } from "./docker";

async function check() {
  try {
    const run = (code: string, setups = [""]) =>
      execute(code, setups, AbortSignal.timeout(60000));
    const [[server]] = await run(
      "SELECT @@VERSION, USER_NAME(), IS_SRVROLEMEMBER('sysadmin');",
    );
    assert.match(String(server.rows[0][0]), /Microsoft SQL Server 2022/);
    assert.equal(server.rows[0][1], "studio_runner");
    assert.equal(server.rows[0][2], 0);
    for (const lesson of catalog.sql) {
      const { code, setup } = nativeLesson(lesson);
      const [result] = await run(code, [setup]);
      assert.ok(result[0]?.rows.length, lesson.id);
    }
    const sets = await run(
      "SELECT n FROM #Test",
      Array.from(
        { length: 6 },
        (_, i) => "CREATE TABLE #Test(n int); INSERT #Test VALUES (" + i + ");",
      ),
    );
    assert.deepEqual(
      sets.map((s) => s[0].rows[0][0]),
      [0, 1, 2, 3, 4, 5],
    );
    console.log("Passed native lessons and six independent temp-table tests.");
  } finally {
    await engine.stop();
  }
}
void check();
