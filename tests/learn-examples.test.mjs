import test from "node:test";
import assert from "node:assert/strict";
import { TOPICS } from "../lib/learn/content/index.ts";
import { runExercise } from "./learn-runtime.mjs";

// Every C# snippet a learn page prints an output for is compiled and run on
// the site's own .NET 10 runtime. The page shows the output; this proves it.
function csharpSnippets() {
  const list = [];
  for (const topic of TOPICS) {
    for (const m of topic.groups.flatMap((g) => g.members))
      if (m.example?.lang === "cs" && m.example.output !== undefined)
        list.push({ where: `${topic.slug} › ${m.id}`, ...m.example });
    for (const f of topic.findIt)
      if (f.lang === "cs" && f.code && f.output !== undefined)
        list.push({ where: `${topic.slug} › find: ${f.title}`, lang: "cs", code: f.code, output: f.output });
    for (const d of topic.drills)
      if (d.kind === "predict" && d.lang === "cs")
        list.push({ where: `${topic.slug} › ${d.id}`, lang: "cs", code: d.code, output: d.answer });
  }
  return list;
}

function program(snippets) {
  return `using System;
using System.Collections;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
${snippets.map((s) => s.prelude ?? "").join("\n")}
public static class Exercise {
  static string Capture(Action body) {
    var previous = Console.Out;
    var writer = new StringWriter();
    Console.SetOut(writer);
    try { body(); }
    catch (Exception e) { writer.Write("UNCAUGHT " + e.GetType().Name + ": " + e.Message); }
    finally { Console.SetOut(previous); }
    return writer.ToString();
  }
${snippets.map((s, i) => `  static void Snippet${i}() {\n${s.code}\n  }`).join("\n")}
  public static string Test(int i) {
    switch (i) {
${snippets.map((_, i) => `      case ${i}: return Capture(Snippet${i});`).join("\n")}
      default: return "";
    }
  }
}`;
}

const normalize = (s) => s.replaceAll("\r\n", "\n").replace(/\n+$/, "");

test("every C# output shown on a learn page is what .NET 10 prints", async () => {
  const snippets = csharpSnippets();
  assert.ok(snippets.length > 0);
  const outputs = await runExercise(program(snippets), snippets.length);
  const wrong = snippets
    .map((s, i) => ({ where: s.where, expected: normalize(s.output), actual: normalize(outputs[i]) }))
    .filter((r) => r.expected !== r.actual);
  assert.deepEqual(wrong, [], "outputs differ from the page");
});
