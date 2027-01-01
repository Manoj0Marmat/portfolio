// T-SQL results recorded on SQL Server 2025 LocalDB by tools/learn/record-tsql.mjs.
// Pages show these, and tests/learn-tsql.test.mjs fails if they go stale.
import joins from "./verified/tsql/joins.json";

export type SqlCell = string | number | boolean | null;
export type SqlResult = {
  sets: { columns: string[]; rows: SqlCell[][] }[];
  error?: string;
};
export type VerifiedFile = { server: string; recordedAt: string; examples: Record<string, SqlResult & { hash: string }> };

const files: Record<string, VerifiedFile> = { joins: joins as VerifiedFile };

export function verifiedFor(slug: string): VerifiedFile | undefined {
  return files[slug];
}
