"use client";
import { createContext, useContext } from "react";
import type { Props } from "./Studio";

import { SyntaxEditor } from "./SyntaxEditor";

export const AzureReady = createContext(false);
export function SqlChoice({ s, update }: Pick<Props, "s" | "update">) {
  const configured = useContext(AzureReady);
  const azure = s.sqlEngine === "azure";
  return (
    <div className="sqlChoice">
      <div className="line" role="group" aria-label="SQL engine">
        <button
          disabled={!configured}
          aria-pressed={azure}
          onClick={() => update({ ...s, sqlEngine: "azure" })}
        >
          Azure SQL
        </button>
        <button
          aria-pressed={!azure}
          onClick={() => update({ ...s, sqlEngine: "sqlite" })}
        >
          SQLite
        </button>
      </div>
      <p className="help">
        {!configured
          ? "Azure SQL is not connected. SQLite is available now. "
          : null}
        {azure
          ? "Native T-SQL · Free tier checked before execution. Use #temporary tables in a single batch."
          : configured ? "SQLite · Runs on this device. Select Azure SQL for T-SQL." : "Queries run on this device."}{" "}
        Each engine keeps its own draft.
      </p>
    </div>
  );
}
export function Playground({ s, update }: Props) {
  const azure = s.sqlEngine === "azure";
  const key = azure ? "azure" : "sqlite";
  return (
    <section className="syntax">
      <h2>SQL playground</h2>
      <SqlChoice s={s} update={update} />
      <article>
        <SyntaxEditor
          key={key}
          azure={azure}
          draft={{ example: s.playground?.[key] }}
          edit={(v) =>
            update({ ...s, playground: { ...s.playground, [key]: v.example } })
          }
        />
      </article>
    </section>
  );
}
