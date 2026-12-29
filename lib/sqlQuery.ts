import { Connection, Request as SqlRequest } from "tedious";
import type { SqlSet } from "../app/(admin)/admin/studio/sqlServer";
export class QueryError extends Error {}
export function query(
  connection: Connection,
  sql: string,
  remaining: { bytes: number },
) {
  return new Promise<SqlSet[]>((resolve, reject) => {
    const sets: SqlSet[] = [];
    let limit = false;
    const request = new SqlRequest(sql, (err) => {
      if (limit)
        return reject(
          new QueryError("Result limit reached. Use TOP and fewer columns."),
        );
      if (err) return reject(new QueryError(err.message.slice(0, 800)));
      resolve(sets);
    });
    function exceeded() {
      if (!limit) {
        limit = true;
        request.cancel();
      }
    }
    request.on("columnMetadata", (cols) => {
      if (!Array.isArray(cols) || cols.length > 48 || sets.length >= 8)
        return exceeded();
      sets.push({
        columns: cols.map((col, i) => col.colName || "Column " + (i + 1)),
        rows: [],
      });
    });
    request.on("row", (cols) => {
      const set = sets.at(-1);
      if (limit || !set || !Array.isArray(cols) || set.rows.length >= 200)
        return exceeded();
      const row = cols.map(({ value }) => {
        if (value instanceof Date)
          return value.toISOString().replace("T00:00:00.000Z", "");
        if (Buffer.isBuffer(value)) return "0x" + value.toString("hex");
        if (typeof value === "bigint") return String(value);
        return value;
      });
      remaining.bytes -= Buffer.byteLength(JSON.stringify(row));
      if (remaining.bytes < 0) return exceeded();
      set.rows.push(row);
    });
    // sp_executesql scopes local temporary tables to one test case.
    connection.execSql(request);
  });
}
