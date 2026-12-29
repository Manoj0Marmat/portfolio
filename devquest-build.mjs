import { build } from "esbuild";
import fs from "node:fs";
import sharp from "sharp";
const out = "public/devquest-runtime";
fs.mkdirSync(out, { recursive: true });
const bundle = {
  bundle: true,
  minify: true,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"', ngDevMode: "false" },
  target: "es2022",
  jsx: "automatic",
};
await build({
  ...bundle,
  entryPoints: ["devquest-angular.mjs"],
  outfile: out + "/angular.js",
});
await build({
  ...bundle,
  entryPoints: ["app/(admin)/admin/studio/devquest/Offline.tsx"],
  outfile: out + "/offline.js",
});
fs.writeFileSync(
  out + "/offline.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DevQuest offline</title><link rel="stylesheet" href="/devquest-runtime/offline.css"><style>body{background:#10171e;font-family:system-ui;margin:16px}*{box-sizing:border-box}</style><div id="root"></div><script src="/devquest-runtime/offline.js"></script></html>`,
);
const svg = Buffer.from(
  '<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><rect fill="#10171e" width="512" height="512"/><circle cx="245" cy="244" r="132" fill="none" stroke="#88e8cf" stroke-width="41"/><path d="M313 314L399 400" stroke="#88e8cf" stroke-width="41" stroke-linecap="round"/><path d="M224 198L176 244L224 289M267 198L315 244L267 289" fill="none" stroke="#ffbc79" stroke-width="23" stroke-linejoin="round"/></svg>',
);
for (const n of [180, 192, 512])
  await sharp(svg)
    .resize(n)
    .png()
    .toFile(out + "/icon-" + n + ".png");
const version = Date.now();
fs.writeFileSync(
  out + "/sw.js",
  "const version=" +
    version +
    ";\n" +
    fs.readFileSync("devquest-sw.js", "utf8"),
);
const licenses = [
  "@angular/core/LICENSE",
  "@angular/common/LICENSE",
  "@angular/platform-browser/LICENSE",
  "@angular/compiler/LICENSE",
  "rxjs/LICENSE.txt",
  "tslib/LICENSE.txt",
  "react/LICENSE",
  "react-dom/LICENSE",
  "scheduler/LICENSE",
  "zod/LICENSE",
];
fs.writeFileSync(
  out + "/licenses.txt",
  licenses
    .map(
      (path) => path + "\n" + fs.readFileSync("node_modules/" + path, "utf8"),
    )
    .join("\n\n"),
);
