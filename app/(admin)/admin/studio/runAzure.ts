import { sqlPreview } from "./sqlPreview";
import type { SqlSet } from "./sqlServer";
export async function runAzure(
  code: string,
  setups: string[],
  signal: AbortSignal,
): Promise<SqlSet[][]> {
  const res = await fetch("/api/studio/sql", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Studio": "1" },
    body: JSON.stringify({ code, setups }),
    signal,
  });
  if (sqlPreview) window.dispatchEvent(new Event("studio-sql-status"));
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.results?.length !== setups.length)
    throw Error(
      data?.error ||
        "SQL Server unavailable. Switch to SQLite for local execution.",
    );
  return data.results;
}
