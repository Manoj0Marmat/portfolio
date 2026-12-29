"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  packSchema,
  progressSchema,
  stateSchema,
  type Pack,
  type State,
} from "./model";
import { Plan, Practice, Library } from "./Study";
import { AzureReady, Playground } from "./SqlChoice";
import { Syntax } from "./Syntax";
import dynamic from "next/dynamic";
import { Editor } from "./Editor";
import "./studio.css";

export type Props = {
  s: State;
  update: (s: State) => void;
  lib: Pack["library"];
};
const endpoint = "/api/studio";
const tabs = [
  "Study plan",
  "Mock interview",
  "C# practice",
  "SQL practice",
  "Syntax trainer",
  "Applications",
  "Résumés",
  "SQL playground",
];
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const QuestHome = dynamic(() => import("./devquest/QuestHome"), { ssr: false });
export default function Studio({
  quest = false,
  nativeSQL = false,
}: {
  quest?: boolean;
  nativeSQL?: boolean;
}) {
  const [tab, setTab] = useState(0);
  const [generation, setGeneration] = useState(0);
  const [pack, setPack] = useState<Pack | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Connecting…");
  const [error, setError] = useState("");
  const [importError, setImportError] = useState("");
  const ref = useRef<{
    version: number;
    pending: Pack | null;
    busy: boolean;
    conflict: boolean;
    timer?: number;
  }>({
    version: 0,
    pending: null,
    busy: false,
    conflict: false,
  });
  const flush = useCallback(async function savePending() {
    const r = ref.current;
    if (!r.pending || r.busy || r.conflict) return;
    const current = r.pending;
    r.busy = true;
    setStatus("Saving…");
    try {
      if (!stateSchema.safeParse(current.state).success)
        throw Error(
          "A field is too long. Shorten the last edit before saving.",
        );
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Studio": "1" },
        body: JSON.stringify({
          revision: r.version,
          state: current.state,
          ...(r.version ? {} : { library: current.library }),
        }),
      });
      const data = await res.json();
      if (res.status === 409) r.conflict = true;
      if (!res.ok) throw Error(data.error);
      r.version = data.revision;
      setError("");
      if (r.pending === current) {
        r.pending = null;
        setStatus("Saved on server");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      setStatus("Unsaved");
      return;
    } finally {
      r.busy = false;
    }
    if (r.pending) void savePending();
  }, []);
  useEffect(() => {
    const r = ref.current;
    const abort = new AbortController();
    let reading = false;
    async function load() {
      if (r.busy || r.pending || reading || r.conflict) return;
      reading = true;
      try {
        const res = await fetch(endpoint, {
          cache: "no-store",
          signal: abort.signal,
        });
        if (res.status === 403) {
          location.replace(
            "/login?callbackUrl=" + encodeURIComponent(location.pathname),
          );
          return;
        }
        const data = await res.json();
        if (!res.ok) throw Error(data.error);
        if (r.pending || r.busy || data.revision < r.version) return;
        if (data.revision > r.version) {
          const loaded = packSchema.parse(data);
          if (nativeSQL && !loaded.state.sqlEngine)
            loaded.state.sqlEngine = "azure";
          if (!nativeSQL && loaded.state.sqlEngine === "azure")
            loaded.state.sqlEngine = "sqlite";
          setPack(loaded);
          setGeneration((g) => g + 1);
          r.version = data.revision;
        }
        setReady(true);
        setStatus(data.revision ? "Saved on server" : "Awaiting import");
        setError("");
      } catch {
        if (!abort.signal.aborted)
          setError(
            "Cannot read private storage. Check your connection or database and reload.",
          );
      } finally {
        reading = false;
      }
    }
    function guard(e: BeforeUnloadEvent) {
      if (r.pending || r.busy) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    function visibility() {
      if (document.hidden) void flush();
      else void load();
    }
    void load();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("online", flush);
    window.addEventListener("focus", load);
    window.addEventListener("beforeunload", guard);
    return () => {
      abort.abort();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("online", flush);
      void flush();
      window.clearTimeout(r.timer);
      window.removeEventListener("focus", load);
      window.removeEventListener("beforeunload", guard);
    };
  }, [flush, nativeSQL]);
  function change(value: Pack, immediate = false) {
    const r = ref.current;
    r.pending = value;
    setPack(value);
    setStatus("Unsaved");
    window.clearTimeout(r.timer);
    if (immediate) void flush();
    else r.timer = window.setTimeout(flush, 500);
  }
  async function readFile(file: File) {
    try {
      if (file.size > 4100000) throw Error();
      const raw = JSON.parse(await file.text());
      if (!pack) {
        change(packSchema.parse(raw), true);
      } else {
        const replacement = raw.library
          ? packSchema.parse(raw).state
          : { ...pack.state, ...progressSchema.parse(raw) };
        if (
          confirm(
            "Replace saved progress with this backup? Full backups also replace code, mock answers, résumé drafts, ratings and any included DevQuest progress.",
          )
        ) {
          change(
            {
              ...pack,
              state: {
                ...replacement,
                quest: replacement.quest ?? pack.state.quest,
              },
            },
            true,
          );
          setGeneration((g) => g + 1);
        }
      }
      setImportError("");
    } catch {
      setImportError(
        "Choose the private study pack or a valid JSON backup under 4.1 MB.",
      );
    }
  }
  const input = (
    <label className="file">
      {pack ? "Restore progress" : "Import private pack"}
      <input
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void readFile(file);
          e.target.value = "";
        }}
      />
    </label>
  );
  const props = pack
    ? {
        s: pack.state,
        lib: pack.library,
        update: (state: State) => change({ ...pack, state }),
      }
    : null;
  return (
    <div className="studio">
      <header>
        <div>
          <small>Owner only · Private workspace</small>
          <h1>{quest ? "DevQuest" : "Interview studio"}</h1>
          <a
            className="text-accent"
            href={quest ? "/admin/studio" : "/admin/studio/devquest"}
          >
            {quest ? "← Interview Studio" : "Play DevQuest →"}
          </a>
        </div>
        <div className="line">
          <span role="status" className="sync">
            {status}
          </span>
          {pack && <button onClick={() => void flush()}>Save now</button>}
        </div>
      </header>
      {error && (
        <div className="warning" role="alert">
          {error}{" "}
          <button onClick={() => location.reload()}>
            Reload saved version
          </button>
        </div>
      )}
      {importError && <p className="warning">{importError}</p>}
      {ready && !pack && (
        <section className="hero">
          <small>One-time setup</small>
          <h2>Bring your study plan with you</h2>
          <p>
            Choose Manoj-Private-Import.json or a full studio backup. Once
            saved, sign in on any device with the same GitHub account. Your
            drafts and notes stay off your public profile.
          </p>
          {input}
        </section>
      )}
      {props && pack && (
        <>
          {quest ? (
            <QuestHome key={generation} {...props} status={status} />
          ) : (
            <AzureReady.Provider value={nativeSQL}>
              <nav aria-label="Studio">
                {tabs.map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={tab === i}
                    onClick={() => {
                      void flush();
                      setTab(i);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </nav>
              {tab === 0 && <Plan key={generation} {...props} />}
              {tab === 1 && <Practice key={generation} {...props} />}
              {tab === 2 && <Library key={generation} {...props} />}
              {tab === 3 && <Library sql key={generation} {...props} />}
              {tab === 4 && <Syntax key={generation} {...props} />}
              {tab === 5 && (
                <section>
                  <small>India · Japan · Other countries</small>
                  <h2>Application log</h2>
                  <p>
                    Include company, role, location, sponsorship, résumé
                    version, status and next follow-up.
                  </p>
                  <textarea
                    aria-label="Application log"
                    rows={14}
                    value={props.s.jobs}
                    maxLength={80000}
                    onChange={(e) =>
                      props.update({ ...props.s, jobs: e.target.value })
                    }
                  />
                </section>
              )}
              {tab === 6 && <Editor {...props} />}
              {tab === 7 && <Playground key={generation} {...props} />}
            </AzureReady.Provider>
          )}
          <details className="backups">
            <summary>Backups &amp; offline tracker import</summary>
            <p>
              Download a dated backup monthly and before restoring. It includes
              your library, code, mock answers, ratings, progress, notes and
              résumés. Keep it private. Timers and open panels reset when you
              leave. An older tracker export restores only study progress, notes
              and applications. Wait for “Saved on server” before switching
              devices.
            </p>
            <div className="line">
              <button
                onClick={() =>
                  download(
                    new Blob([JSON.stringify(pack)], {
                      type: "application/json",
                    }),
                    "private-studio-" +
                      new Date().toISOString().slice(0, 10) +
                      ".json",
                  )
                }
              >
                Download private backup
              </button>
              {input}
            </div>
          </details>
        </>
      )}
    </div>
  );
}
