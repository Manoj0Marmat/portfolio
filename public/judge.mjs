import { compiler } from "./compiler.mjs";
import { sqlRunner } from "./sql-runner.mjs?v=4";
// Leave onmessage unset so .NET detects a standalone Web Worker, not a pthread.
self.addEventListener(
  "message",
  async ({ data: { source, index, count, setups, debug } }) => {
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
        self.postMessage({ progress: "Starting .NET…" });
        const cs = await compiler(new Uint8Array(bytes), manifest);
        self.postMessage({ progress: "Compiling C#…" });
        const error = debug ? cs.CompileDebug(source) : cs.Compile(source);
        if (error) throw Error(error);
        if (debug) {
          self.postMessage({ progress: "Running debug case…" });
          const result = JSON.parse(cs.RunDebug(0));
          self.postMessage({ ...result, steps: JSON.parse(result.steps) });
          return;
        }
        run = (i) => cs.Run(i);
      } else {
        const sql = await sqlRunner();
        if (debug) {
          const { inspect } = await import("./sql-debug.mjs?v=2");
          self.postMessage({ progress: "Running SQL previews…" });
          self.postMessage(sql(setups[0], source, index, inspect));
          return;
        }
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
          actual:
            actual.length > 512 ? "Output exceeds 512 characters" : actual,
        });
      }
    } catch (e) {
      self.postMessage({ error: String(e).slice(0, 1600) });
    }
  },
  { once: true },
);
