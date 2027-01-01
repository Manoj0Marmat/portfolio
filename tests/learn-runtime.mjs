// Boots the site's own .NET 10 + Roslyn WebAssembly runtime inside Node, the
// same way tests/debug.test.mjs does, so /learn content is checked against real
// .NET rather than against expectations typed by hand.
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { compiler } from "../public/compiler.mjs";

let runtime;
export function dotnet() {
  runtime ??= compiler(
    gunzipSync(
      fs.readFileSync(new URL("../public/runtime/assemblies.bin", import.meta.url)),
    ),
    JSON.parse(
      fs.readFileSync(new URL("../public/runtime/manifest.json", import.meta.url)),
    ),
  );
  return runtime;
}

/** Compiles a source that defines `static class Exercise { static string Test(int) }`. */
export async function runExercise(source, count) {
  const p = await dotnet();
  const errors = p.Compile(source);
  if (errors) throw new Error("C# compile failed:\n" + errors);
  return Array.from({ length: count }, (_, i) => p.Run(i));
}

export const csString = (s) =>
  '"' + s.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n") + '"';
