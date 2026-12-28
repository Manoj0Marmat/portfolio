import { compiler } from "./compiler.mjs";
import { sqlRunner } from "./sql-runner.mjs";
self.onmessage = async ({ data: { source, index, count, setups } }) => {
  try {
    let run;
    if (index < 21) {
      const [pack, manifest] = await Promise.all([
        fetch("/runtime/assemblies.bin"),
        fetch("/runtime/manifest.json").then((r) => r.json()),
      ]);
      const bytes = await new Response(
        pack.body.pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
      const cs = await compiler(new Uint8Array(bytes), manifest);
      self.postMessage({ progress: "Compiling C#…" });
      const error = cs.Compile(source);
      if (error) throw Error(error);
      run = (i) => cs.Run(i);
    } else {
      const sql = await sqlRunner();
      run = (i) => sql(setups[i], source, index);
    }
    self.postMessage({ progress: "Running tests…" });
    for (let i = 0; i < count; i++) {
      let actual;
      try {
        actual = run(i);
      } catch (e) {
        actual = "Error: " + e.message;
      }
      self.postMessage({
        actual: actual.length > 512 ? "Output exceeds 512 characters" : actual,
      });
    }
  } catch (e) {
    self.postMessage({ error: String(e).slice(0, 1600) });
  }
};
