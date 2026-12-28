import { compiler } from "../public/compiler.mjs";
import fs from "node:fs";
import { gunzipSync } from "node:zlib";
const p = await compiler(
  new Uint8Array(gunzipSync(fs.readFileSync("public/runtime/assemblies.bin"))),
  JSON.parse(fs.readFileSync("public/runtime/manifest.json")),
);
const err = p.Compile(
  "class Exercise {public static string Test(int i)=> (i*2).ToString();}",
);
console.log(err || p.Run(4));
