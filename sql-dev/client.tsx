import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import { z } from "zod";
import { Syntax } from "../app/(admin)/admin/studio/Syntax";
import { Library } from "../app/(admin)/admin/studio/Study";
import { Playground, AzureReady } from "../app/(admin)/admin/studio/SqlChoice";
import {
  exercise,
  stateSchema,
  type State,
  type Exercise,
  type Pack,
} from "../app/(admin)/admin/studio/model";
import "../app/(admin)/admin/studio/studio.css";
import "./screen.css";
const init = {
  done: {},
  notes: {},
  proof: {},
  passed: {},
  jobs: "",
  resumes: [{ name: "", label: "", role: "", contact: "", sections: [] }],
  ratings: {},
  sqlEngine: "sqlite",
  syntax: { language: "sql", cs: "", sql: "", reviews: {} },
};
const fixtures = z.array(exercise).length(6);
function read<T>(key: string, schema: z.ZodType<T>, fallback: T) {
  try {
    return schema.parse(JSON.parse(localStorage.getItem(key) ?? "null"));
  } catch {
    return fallback;
  }
}
const tabs = ["Syntax trainer", "SQL practice", "SQL playground"];
function Workspace() {
  const [s, set] = useState(() =>
    read("sql-development", stateSchema, stateSchema.parse(init)),
  );
  const [items, load] = useState<Exercise[]>(() =>
    read("sql-fixtures", fixtures, []),
  );
  const [tab, select] = useState(0);
  const [status, report] = useState("Checking");
  const [message, warn] = useState("");
  const [enabled, enable] = useState(false);
  async function control(action: string) {
    try {
      const res = await fetch("/engine/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Studio": "1" },
        body: "{}",
      });
      if (!res.ok) throw Error();
      const info = await res.json();
      report(info.status);
      enable(info.enabled);
      if (!info.enabled) set((prev) => ({ ...prev, sqlEngine: "sqlite" }));
    } catch {
      report("Unavailable or busy");
    }
  }
  useEffect(() => {
    const id = window.setTimeout(() => void control("status"), 0);
    const check = () => void control("status");
    window.addEventListener("studio-sql-status", check);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("studio-sql-status", check);
    };
  }, []);
  function update(next: State) {
    set(next);
    try {
      localStorage.setItem("sql-development", JSON.stringify(next));
    } catch {
      warn("Browser storage unavailable. Changes are in memory only.");
    }
  }
  const props = {
    s,
    update,
    lib: {
      exercises: [...Array(21), ...items],
      cards: [],
      weeks: [],
    } as Pack["library"],
  };
  return (
    <main className="studio">
      <header>
        <div>
          <small>Private development preview</small>
          <h1>Studio SQL</h1>
        </div>
        <div className="line">
          <button onClick={() => control("status")}>Refresh · {status}</button>
          <button onClick={() => control("stop")}>Stop database</button>
        </div>
      </header>
      <p className="help">
        {enabled
          ? "Docker starts on the first native run and stops after five idle minutes."
          : "Run npm run sql:prepare in the development terminal, then select Refresh. SQLite is available."}{" "}
        Stop the Codespace separately. Drafts stay in this browser.
      </p>
      <nav>
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={i === tab} onClick={() => select(i)}>
            {name}
          </button>
        ))}
      </nav>
      {message && <p role="alert">{message}</p>}
      <AzureReady.Provider value={enabled}>
        {tab === 0 && <Syntax {...props} />}
        {tab === 1 && (
          <>
            <details open={!items.length}>
              <summary>Import six SQL test exercises</summary>
              <p>
                In your private Interview Studio, open SQL practice and select
                Export SQL exercises. Choose that file here. Importing a
                replacement resets the exercise drafts.
              </p>
              <input
                type="file"
                accept=".json"
                aria-label="SQL exercises"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    if (file.size > 1500000) throw Error();
                    const data = fixtures.parse(JSON.parse(await file.text()));
                    if (
                      items.length &&
                      !confirm(
                        "Replace these exercises and clear their drafts?",
                      )
                    )
                      return;
                    localStorage.setItem("sql-fixtures", JSON.stringify(data));
                    warn("");
                    load(data);
                    update({ ...s, drafts: {}, azureDrafts: {} });
                  } catch {
                    warn(
                      "Choose the SQL-only exercise export and allow local browser storage.",
                    );
                  }
                }}
              />
            </details>
            {!!items.length && (
              <Library key={JSON.stringify(items).length} {...props} sql />
            )}
          </>
        )}
        {tab === 2 && <Playground {...props} />}
      </AzureReady.Provider>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Workspace />);
