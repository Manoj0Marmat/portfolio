import { games, zero, dateKey, type Quest } from "./engine";
export function sum(entries: (typeof zero)[]) {
  return entries.reduce(
    (t, e) => ({
      count: t.count + e.count,
      right: t.right + e.right,
      ms: t.ms + e.ms,
      xp: t.xp + e.xp,
    }),
    zero,
  );
}
export function accuracy(e: typeof zero) {
  return e.count ? Math.round((e.right / e.count) * 100) + "%" : "—";
}
export function dayList(now: number, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    return dateKey(+d);
  });
}
export function metrics(q: Quest, now: number) {
  const total = sum(Object.values(q.days)),
    today = q.days[dateKey(now)] ?? zero;
  const days = dayList(now, Object.keys(q.days).length + 2);
  let streak = 0;
  for (const day of days.slice(today.count ? 0 : 1)) {
    if (!q.days[day]) break;
    streak++;
  }
  const mem = Object.values(q.memory),
    unique = mem.length,
    first = mem.filter((x) => x.first).length;
  const mastered = mem.filter((x) => x.stage >= 5).length;
  const due = mem.filter((x) => x.due <= now).length;
  return { total, today, streak, unique, first, mastered, due };
}
export function Stats({ q, now }: { q: Quest; now: number }) {
  const { total, streak, unique, first, mastered } = metrics(q, now);
  const days = dayList(now, 91);

  const rows = (data: Quest["days"], names?: string[]) =>
    Object.entries(data)
      .sort(([, a], [, b]) => a.right / a.count - b.right / b.count)
      .map(([k, e]) => (
        <div className="dqBar" key={k}>
          <span>{names?.[+k] ?? k}</span>
          <progress value={e.right} max={e.count} />
          <span>
            {e.right}/{e.count} · {accuracy(e)}
          </span>
        </div>
      ));
  return (
    <div className="dqPanel">
      <small>Lifetime · DevQuest games</small>
      <h2>
        {total.count} answered · {accuracy(total)} correct
      </h2>
      <p>
        {q.sessions} sessions · best {q.best} correct in one session ·{" "}
        {Math.round(total.ms / 60000)} active minutes ·{" "}
        {total.count ? (total.ms / total.count / 1000).toFixed(1) : 0}s per
        answer
      </p>
      <p>
        {unique} distinct prompts or templates ·{" "}
        {unique ? Math.round((100 * first) / unique) : 0}% first try without a
        hint · {mastered} at 5+ successful reviews
      </p>
      <h3>Last 13 weeks</h3>
      <div className="dqHeat">
        {days.reverse().map((d) => (
          <span
            key={d}
            title={d + " · " + (q.days[d]?.count ?? 0)}
            style={{
              background: q.days[d]
                ? "rgba(117,241,201," +
                  Math.min(1, 0.28 + q.days[d].count * 0.06) +
                  ")"
                : "#27313c",
            }}
          />
        ))}
      </div>
      <p>Brighter squares mean more answers. Today is bottom right.</p>
      <div className="line">
        {[7, 30, 91].map((n) => {
          const e = sum(dayList(now, n).map((k) => q.days[k] ?? zero));
          return (
            <b key={n}>
              {n} days · {e.count} / {accuracy(e)}
            </b>
          );
        })}
      </div>
      <h3>Accuracy by subject</h3>
      {rows(q.byTopic)}
      <h3>Difficulty</h3>
      {rows(q.byLevel, ["Easy", "Medium", "Hard"])}
      <details>
        <summary>Game breakdown</summary>
        {rows(q.byGame, games)}
      </details>
      <h3>Achievements</h3>
      {[
        [streak, 30, "Consistency · current streak"],
        [q.byGame[1]?.right ?? 0, 100, "Bug Slayer"],
        [q.byTopic["SQL Server"]?.count ?? 0, 250, "SQL Master"],
        [first, 100, "Memory Champion"],
        [q.byGame[0]?.right ?? 0, 50, "Speed Coder"],
        [
          Object.values(q.byTopic).filter(
            (e) => e.count >= 20 && e.right / e.count >= 0.8,
          ).length,
          5,
          "Interview Ready · 80% over 20+ questions per subject",
        ],
      ].map(([v, t, name]) => (
        <p key={name}>
          {Number(v) >= Number(t) ? "★" : "☆"} {name} · {v}/{t}
        </p>
      ))}
      <details>
        <summary>Last {q.history.length} answers</summary>
        {q.history.map((e) => (
          <p key={e.token}>
            {e.ok ? "✓" : "×"} {games[e.game]} · {e.topic} ·{" "}
            {new Date(e.at).toLocaleString()} · {(e.ms / 1000).toFixed(1)}s
          </p>
        ))}
      </details>
    </div>
  );
}
