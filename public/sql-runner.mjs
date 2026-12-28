export async function sqlRunner() {
  const { default: init } =
    typeof process === "undefined"
      ? await import("./runtime/sqlite.js")
      : await import("sql.js");
  const SQL = await init({
    locateFile: () =>
      typeof window === "undefined" && typeof process !== "undefined"
        ? "public/runtime/sql-wasm.wasm"
        : new URL("./runtime/sql-wasm.wasm", import.meta.url).href,
  });
  return (setup, code, index, inspect) => {
    const db = new SQL.Database();
    try {
      const adapt = (s) =>
        s
          .replace(/#(Users|Logins|Customers|Ledger|Orders|Employee)\b/gi, "$1")
          .replace(/\bN'/g, "'");
      db.run(
        adapt(setup.replace(/INSERT #/g, "INSERT INTO #")).replace(
          /'202501(\d\d)'/g,
          "'2025-01-$1'",
        ),
      );
      db.run("PRAGMA query_only=ON");
      const query = adapt(code.trim().replace(/^;+\s*/, ""));
      const stmt = db.prepare(query);
      const rows = [];
      while (stmt.step()) {
        if (rows.length >= 100) throw Error("Too many rows");
        const row = stmt.get();
        if (index === 25)
          for (const n of [1, 2]) {
            if (/^2025-01-\d\d$/.test(row[n]))
              row[n] = Number(row[n].slice(-2));
          }
        rows.push([23, 26].includes(index) && row.length === 1 ? row[0] : row);
      }
      if (!stmt.getColumnNames().length) throw Error("Return rows with SELECT");
      stmt.free();
      const actual = JSON.stringify(rows);
      return inspect ? { actual, ...inspect(db, query, code, adapt) } : actual;
    } finally {
      db.close();
    }
  };
}
