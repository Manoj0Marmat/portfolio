import fs from "node:fs";
import { gzipSync } from "node:zlib";
const dir = "judge/browser/wwwroot/_framework/",
  out = "public/runtime/";
fs.mkdirSync(out, { recursive: true });
const loader = fs.readFileSync(dir + "dotnet.js", "utf8");
const { resources } = JSON.parse(
  loader.split("/*json-start*/")[1].split("/*json-end*/")[0],
);
let offset = 0;
const manifest = [];
const buffers = [...resources.coreAssembly, ...resources.assembly].map(
  ({ name, virtualPath }) => {
    const data = fs.readFileSync(dir + name);
    manifest.push([name, virtualPath, offset, data.length]);
    offset += data.length;
    return data;
  },
);
for (const name of fs.readdirSync(dir).filter((n) => /\.(js|wasm)$/.test(n)))
  fs.copyFileSync(dir + name, out + name);
fs.writeFileSync(out + "assemblies.bin", gzipSync(Buffer.concat(buffers)));
fs.writeFileSync(out + "manifest.json", JSON.stringify(manifest));
fs.writeFileSync(
  out + "sqlite.js",
  "var module;\n" +
    fs.readFileSync("node_modules/sql.js/dist/sql-wasm.js", "utf8") +
    "\nexport default initSqlJs;",
);
fs.copyFileSync(
  "node_modules/sql.js/dist/sql-wasm.wasm",
  out + "sql-wasm.wasm",
);
fs.copyFileSync("node_modules/sql.js/LICENSE", out + "sqlite-LICENSE.txt");
