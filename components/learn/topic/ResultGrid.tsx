import type { SqlResult } from "@/lib/learn/verified";

/** A result set exactly as SQL Server returned it. NULL is shown as NULL. */
export function ResultGrid({ result, caption = "Result" }: { result: SqlResult; caption?: string }) {
  if (result.error)
    return (
      <p className="output" style={{ color: "var(--k-bad)" }}>
        {result.error}
      </p>
    );
  return (
    <div className="space-y-2">
      {result.sets.map((set, n) => (
        <div key={n} className="scroll-x rounded-lg border border-white/10" data-lenis-prevent>
          <table className="w-full min-w-max text-left font-mono text-xs">
            <caption className="sr-only">
              {caption} {result.sets.length > 1 ? n + 1 : ""}
            </caption>
            <thead>
              <tr className="text-muted">
                {set.columns.map((c, i) => (
                  <th key={i} scope="col" className="border-b border-white/10 px-3 py-1.5 font-medium">
                    {c || "(no name)"}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {set.rows.map((r, i) => (
                <tr key={i} className="odd:bg-[var(--k-surface)]">
                  {r.map((v, j) => (
                    <td key={j} className={`px-3 py-1 ${v === null ? "text-muted italic" : ""}`}>
                      {v === null ? "NULL" : String(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-white/10 px-3 py-1 font-mono text-[0.68rem] text-muted">
            {set.rows.length} row{set.rows.length === 1 ? "" : "s"} · returned by SQL Server 2025 (LocalDB)
          </p>
        </div>
      ))}
    </div>
  );
}
