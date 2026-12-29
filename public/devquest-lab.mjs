import { compiler } from "./compiler.mjs";
self.addEventListener(
  "message",
  async ({ data: { code, input, lang } }) => {
    try {
      if (lang === "sql") {
        const { default: init } = await import("./runtime/sqlite.js");
        const SQL = await init({
          locateFile: () =>
            new URL("./runtime/sql-wasm.wasm", import.meta.url).href,
        });
        const db = new SQL.Database();
        try {
          const out = [];
          const values = [];
          for (const stmt of db.iterateStatements(code)) {
            const columns = stmt.getColumnNames();
            const rows = [];
            while (stmt.step()) {
              if (rows.length === 200) throw Error("Add LIMIT 200 or less.");
              rows.push(
                stmt
                  .get()
                  .map((x) => (x === null ? "NULL" : String(x).slice(0, 256)))
                  .join("   |   "),
              );
            }
            if (columns.length) values.push(rows);
            if (columns.length)
              out.push(
                [columns.join("   |   "), ...rows, rows.length + " rows"].join(
                  "\n",
                ),
              );
            if (out.length > 20) throw Error("Use at most 20 result sets.");
          }
          self.postMessage({
            values,
            output:
              out.join("\n\n") ||
              "Statements completed. Use SELECT to inspect the rows.",
          });
        } finally {
          db.close();
        }
        return;
      }
      const [pack, manifest] = await Promise.all([
        fetch("/runtime/assemblies.bin"),
        fetch("/runtime/manifest.json").then((r) => r.json()),
      ]);
      const bytes = new Uint8Array(
        await new Response(
          pack.body.pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer(),
      );
      const cs = await compiler(bytes, manifest);
      for (const [, name, start, len] of manifest)
        if (
          [
            "System.Threading.dll",
            "System.Threading.Tasks.dll",
            "System.IO.dll",
          ].includes(name)
        )
          cs.AddReference(bytes.subarray(start, start + len));
      const source = `using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Text;
using System.IO;
class Exercise {
 public static string Test(int i) {
 var log = new StringWriter();
 Console.SetOut(log);
 Console.SetIn(new StringReader(${JSON.stringify(input)}));
 try { Run(); } catch(Exception ex){log.WriteLine(ex.GetType().Name+": "+ex.Message);}
 return log.ToString();
 }
 static void Run() {
#line 1 "Playground.cs"
${code}
#line default
 }
}`;
      const err = cs.Compile(source);
      if (err) throw Error(err);
      const output = cs.Run(0);
      self.postMessage({
        output: output.slice(0, 32000) || "Completed without console output.",
      });
    } catch (e) {
      self.postMessage({ error: String(e).slice(0, 1800) });
    }
  },
  { once: true },
);
