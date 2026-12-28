// Work from the editor text. SQLite's adapted text can have different offsets
// after removing a # prefix, an N string prefix, or leading blank lines.
function scan(source) {
  const tokens = [];
  let depth = 0,
    line = 1,
    base = 0;
  const pattern =
    /\s+|--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|\[[^\]]*\]|\x60(?:\x60\x60|[^\x60])*\x60|[#\w$]+|./g;
  for (const m of source.matchAll(pattern)) {
    const text = m[0],
      start = m.index;
    const row = line,
      col = start - base;
    for (const nl of text.matchAll(/\n/g)) {
      line++;
      base = start + nl.index + 1;
    }
    if (/^(?:\s|--|\/\*)/.test(text)) continue;
    if (text === ")") depth--;
    if (!depth && text === ";" && tokens.length) break;
    if (text !== ";" || tokens.length)
      tokens.push({
        word: text.toUpperCase(),
        text,
        start,
        end: start + text.length,
        row,
        col,
        depth,
      });
    if (text === "(") depth++;
  }
  return tokens;
}

const explanations = {
  FROM: "Read the source rows before filtering.",
  JOIN: "Match rows using the join condition. Check for duplicate matches or missing rows.",
  WHERE:
    "Keep rows whose condition evaluates to true. False and NULL are discarded.",
  "GROUP BY":
    "Combine matching keys into groups. This preview includes the selected aggregates.",
  HAVING: "Filter the groups after aggregation.",
  SELECT:
    "Compute the selected columns and expressions for the surviving rows.",
  "ORDER BY": "Sort the projected rows using these keys.",
  LIMIT: "Apply the requested row limit and any offset.",
  WINDOW: "Define named windows used by the selected expressions.",
};

export function inspect(db, query, source = query, adapt = (s) => s) {
  const steps = [];
  const tokens = scan(source);
  const top = tokens.filter((t) => t.depth === 0);
  const select = top.find((t) => t.word === "SELECT");
  const last = tokens.at(-1)?.end ?? source.length;
  function capture(title, sql, start, end, why) {
    let stmt, values;
    try {
      stmt = db.prepare(sql);
      const columns = stmt.getColumnNames(),
        rows = [];
      while (rows.length < 51 && stmt.step())
        rows.push(
          stmt.get().map((v) => (typeof v === "string" ? v.slice(0, 256) : v)),
        );
      values = {
        columns,
        rows: rows.slice(0, 50),
        truncated: rows.length > 50,
      };
    } catch (e) {
      values = { unavailable: String(e) };
    } finally {
      stmt?.free();
    }
    // A multiline clause gets one cursor stop per code line, sharing one
    // preview. A wrapped expression is not a set of separate SQL queries.
    const ranges = new Map();
    for (const t of tokens) {
      if (!start || t.start < start.start || t.start >= end) continue;
      t.text.split("\n").forEach((part, i) => {
        if (!part.trim()) return;
        const col = i ? 0 : t.col,
          row = t.row + i;
        const old = ranges.get(row);
        ranges.set(row, { from: old?.from ?? col, to: col + part.length });
      });
    }
    if (!ranges.size) steps.push([0, [title], values, { why }]);
    let n = 0;
    for (const [row, range] of ranges)
      steps.push([
        row,
        [title],
        values,
        { ...range, why, part: ++n, total: ranges.size },
      ]);
  }
  const tables =
    db.exec("SELECT name FROM sqlite_master WHERE type='table'")[0]?.values ??
    [];
  for (const [name] of tables) {
    const ref = tokens.find(
      (t, i) =>
        ["FROM", "JOIN"].includes(tokens[i - 1]?.word) &&
        t.text.replace(/^[#"'\[\x60]|["'\]\x60]$/g, "").toUpperCase() ===
          name.toUpperCase(),
    );
    if (ref)
      capture(
        "Input · " + name,
        'SELECT * FROM "' + name.replaceAll('"', '""') + '"',
        ref,
        ref.end,
        "Inspect the original table for this test case.",
      );
  }
  capture(
    "SQLite query plan",
    "EXPLAIN QUERY PLAN " + query,
    null,
    0,
    "SQLite’s plan for the complete query. The following highlights explain logical stages.",
  );
  const plan = steps.pop()[2];
  if (
    !select ||
    top.some((t) => ["UNION", "INTERSECT", "EXCEPT"].includes(t.word))
  ) {
    capture(
      "Query result",
      query,
      top[0],
      last,
      "Complete result. This query shape is shown as one statement.",
    );
    return { steps, plan };
  }
  const prefix = source.slice(top[0].start, select.start);
  if (top[0].word === "WITH") {
    let begin = top[1]?.word === "RECURSIVE" ? 2 : 1;
    for (let i = begin; i < top.indexOf(select); i++) {
      if (top[i].word !== ")" || ![",", "SELECT"].includes(top[i + 1]?.word))
        continue;
      const name = top[begin];
      const sql =
        source.slice(top[0].start, top[i].end) + "\nSELECT * FROM " + name.text;
      capture(
        "CTE · " + name.text,
        adapt(sql),
        begin <= 2 ? top[0] : name,
        top[i].end,
        "Inspect the named query before the outer SELECT uses it.",
      );
      begin = i + 2;
    }
  }
  const parts = [];
  for (let i = top.indexOf(select); i < top.length; i++) {
    let t = top[i],
      title = t.word;
    if (["GROUP", "ORDER"].includes(title) && top[i + 1]?.word === "BY")
      title += " BY";
    if (!Object.hasOwn(explanations, title)) continue;
    if (title === "JOIN") {
      let j = i;
      while (
        j > 0 &&
        [
          "LEFT",
          "RIGHT",
          "INNER",
          "OUTER",
          "CROSS",
          "FULL",
          "NATURAL",
        ].includes(top[j - 1].word)
      )
        j--;
      t = top[j];
    }
    parts.push({ title, t });
  }
  if (parts.length > 40) {
    capture(
      "Query result",
      query,
      select,
      last,
      "Complete statement. Too many clauses for separate previews.",
    );
    return { steps, plan };
  }
  const from = parts.find((p) => p.title === "FROM");
  const ordered = parts.map((p, i) => ({
    ...p,
    end: parts[i + 1]?.t.start ?? last,
  }));
  const projection = ordered.shift();
  const tail = ordered.filter((p) => ["ORDER BY", "LIMIT"].includes(p.title));
  for (const p of ordered) {
    if (tail.includes(p)) continue;
    const raw = from && ["FROM", "JOIN", "WHERE"].includes(p.title);
    const sql = raw
      ? prefix + "SELECT * " + source.slice(from.t.start, p.end)
      : source.slice(top[0].start, p.end);
    capture(p.title, adapt(sql), p.t, p.end, explanations[p.title]);
  }
  const windowed = tokens.some(
    (t) =>
      t.word === "OVER" && t.start >= select.start && t.start < projection.end,
  );
  capture(
    "SELECT",
    tail.length ? adapt(source.slice(top[0].start, tail[0].t.start)) : query,
    select,
    projection.end,
    windowed
      ? "Calculate the window expressions over the selected rows. OVER controls each window’s partition and ordering."
      : explanations.SELECT,
  );
  for (const p of tail)
    capture(
      p.title,
      adapt(source.slice(top[0].start, p.end)),
      p.t,
      p.end,
      explanations[p.title],
    );
  return { steps, plan };
}
