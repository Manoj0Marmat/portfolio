"use client";
import { useState, useRef, useEffect } from "react";
import type { Quest } from "./engine";
const samples = {
  cs: "Console.WriteLine(int.MaxValue);\nConsole.WriteLine(int.MinValue);\nConsole.WriteLine(Console.ReadLine());",
  sql: "CREATE TABLE Orders (Id INTEGER, Amount REAL);\nINSERT INTO Orders VALUES (1, 50), (2, 125);\nSELECT * FROM Orders WHERE Amount > 75;",
  ng: 'count = signal(0);\ndouble = computed(() => this.count() * 2);\nincrement() { this.count.update(n => n + 1); }\n---\n<h2>Count {{ count() }}</h2>\n<button (click)="increment()">+1</button>\n<p>Double {{ double() }}</p>',
};
export default function Labs({
  q,
  save,
}: {
  q: Quest;
  save: (v: Quest) => void;
}) {
  const [lang, choose] = useState<keyof typeof samples>("cs");
  const [input, set] = useState("Hello, Manoj");
  const [busy, run] = useState(false),
    [output, print] = useState(""),
    [preview, render] = useState("");
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const code = q.snippets[lang] ?? samples[lang];
  function edit(value: string) {
    save({ ...q, snippets: { ...q.snippets, [lang]: value } });
  }
  async function execute() {
    stop.current();
    render("");
    run(true);
    print("");
    let alive = true;
    let worker: Worker | undefined;
    const controller = new AbortController();
    const timer = setTimeout(
      () => finish("Time limit reached. Check your loop or network."),
      lang === "cs" ? 60000 : 12000,
    );
    function finish(message = "") {
      if (!alive) return;
      alive = false;
      clearTimeout(timer);
      controller.abort();
      worker?.terminate();
      run(false);
      print(message);
    }
    stop.current = () => finish("Stopped.");
    try {
      if (lang === "ng") {
        const parts = code.split(/\r?\n---\r?\n/);
        if (parts.length !== 2)
          throw Error(
            "Separate class members and the Angular template with --- on its own line.",
          );
        const res = await fetch("/devquest-runtime/angular.js", {
          signal: controller.signal,
        });
        if (!res.ok) throw Error("Angular preview runtime unavailable.");
        const runtime = await res.text();
        if (!alive) return;
        const snippet = JSON.stringify({
          body: parts[0],
          template: parts[1],
        }).replaceAll("<", "\\u003c");
        render(
          `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval';style-src 'unsafe-inline';form-action 'none';base-uri 'none'"><style>body{font-family:system-ui;padding:10px}button{padding:12px}pre{color:#902020;white-space:pre-wrap}</style><dq-preview></dq-preview><pre id="status"></pre><script type="application/json" id="snippet">${snippet}</script><script>${runtime.replace(/<\/script/gi, "<\\/script")}</script>`,
        );
        finish();
        return;
      }
      worker = new Worker("/devquest-lab.mjs", { type: "module" });
      worker.onmessage = (e) => finish(e.data.error || e.data.output);
      worker.onerror = (e) =>
        finish(e.message || "Runner unavailable. Check your connection.");
      worker.postMessage({ lang, code, input });
    } catch (e) {
      finish(String(e));
    }
  }
  return (
    <div className="dqPanel">
      <small>Sandbox · one saved snippet per language</small>
      <h2>Playground</h2>
      <div className="line">
        {(["cs", "sql", "ng"] as const).map((key, i) => (
          <button
            disabled={busy}
            key={key}
            aria-pressed={key === lang}
            onClick={() => {
              choose(key);
              render("");
              print("");
            }}
          >
            {["C#", "SQL", "Angular"][i]}
          </button>
        ))}
      </div>
      <p>
        {lang === "cs"
          ? "Write synchronous statements or local functions. Console, LINQ, collections and common namespaces are included."
          : lang === "sql"
            ? "SQLite · fresh in-memory database on each run. Include setup and SELECT in the same snippet."
            : "Angular · JavaScript class members above --- and a template below. Use signal, computed and rx (RxJS). Preview runs in an isolated frame."}
      </p>
      <textarea
        aria-label="Playground code"
        rows={11}
        maxLength={16000}
        value={code}
        spellCheck={false}
        autoCapitalize="off"
        onChange={(e) => edit(e.target.value)}
      />
      {lang === "cs" && (
        <label>
          Console input
          <textarea
            rows={2}
            value={input}
            maxLength={4000}
            onChange={(e) => set(e.target.value)}
          />
        </label>
      )}
      <div className="line">
        <button
          className="primary"
          disabled={busy || !code.trim()}
          onClick={execute}
        >
          Run snippet
        </button>
        {busy && <button onClick={() => stop.current()}>Stop</button>}
        {preview && <button onClick={() => render("")}>Close preview</button>}
        <button
          onClick={() => {
            if (confirm("Replace this snippet with the example?"))
              edit(samples[lang]);
          }}
        >
          Restore sample
        </button>
      </div>
      <small>Output</small>
      <pre role="status">
        {busy
          ? "Running…"
          : output ||
            (!preview ? "Run the example to see its output." : "Preview below")}
      </pre>
      {preview && (
        <iframe
          title="Angular preview"
          sandbox="allow-scripts"
          srcDoc={preview}
        />
      )}
    </div>
  );
}
