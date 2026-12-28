export function inspect(db, query) {
  const steps = [];
  function capture(title, sql) {
    let stmt;
    try {
      stmt = db.prepare(sql);
      const columns = stmt.getColumnNames();
      const rows = [];
      while (rows.length < 51 && stmt.step())
        rows.push(
          stmt.get().map((v) => (typeof v === "string" ? v.slice(0, 256) : v)),
        );
      steps.push([
        0,
        [title],
        { columns, rows: rows.slice(0, 50), truncated: rows.length > 50 },
      ]);
    } catch (e) {
      steps.push([0, [title], { unavailable: String(e) }]);
    } finally {
      stmt?.free();
    }
  }
  for (const [name] of db.exec(
    "SELECT name FROM sqlite_master WHERE type='table'",
  )[0]?.values ?? [])
    capture(name, 'SELECT * FROM "' + name.replaceAll('"', '""') + '"');
  capture("SQLite query plan", "EXPLAIN QUERY PLAN " + query);
  // Only derive prefixes for a single, flat SELECT. CTEs and nested queries
  // still have input tables, a real query plan and final rows.
  const clean = query.trim().replace(/;$/, "");
  const masked = clean.replace(
    /'(?:''|[^'])*'|"(?:""|[^"])*"|\[[^\]]*\]/g,
    (s) => " ".repeat(s.length),
  );
  if (
    /^select\b/i.test(masked) &&
    !/;|--|\/\*|\b(union|intersect|except|window|over|with)\b/i.test(masked) &&
    masked.match(/\bselect\b/gi)?.length === 1
  ) {
    const parts = [
      ...masked.matchAll(
        /\b(from|where|group\s+by|having|order\s+by|limit)\b/gi,
      ),
    ];
    const from = parts[0]?.index;
    if (parts[0]?.[0].toLowerCase() === "from") {
      for (let i = 0; i < parts.length; i++) {
        const title = parts[i][0].toUpperCase();
        if (/^(ORDER|LIMIT)/.test(title)) break;
        const end = parts[i + 1]?.index ?? clean.length;
        const preview = /^(FROM|WHERE)/.test(title)
          ? "SELECT * " + clean.slice(from, end)
          : clean.slice(0, end);
        capture(title === "FROM" ? "FROM / JOIN" : title, preview);
      }
    }
  }
  capture("Query result", query);
  return steps;
}
