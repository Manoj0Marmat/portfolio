import { sqlPreview } from "./sqlPreview";
import { useEffect, useState } from "react";
import { download } from "./Studio";
import { Solve } from "./Solve";
import type { Props } from "./Studio";
import { next, count, score, type Card } from "./model";

function Clock({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [end, setEnd] = useState(0);
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setEnd(0);
    }, 250);
    return () => clearInterval(timer);
  }, [end]);
  return (
    <div className="line">
      <button
        className="timer"
        onClick={() => {
          if (!left) setLeft(seconds);
          setEnd(end ? 0 : Date.now() + (left || seconds) * 1000);
        }}
      >
        {end ? "Pause" : left ? "Start" : "Time’s up · Restart"} ·{" "}
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </button>
      <button
        onClick={() => {
          setLeft(seconds);
          setEnd(0);
        }}
      >
        Reset
      </button>
    </div>
  );
}
function Answer({ card }: { card: Card }) {
  const [answer, ...code] = card[3].split("~");
  return (
    <details>
      <summary>Reveal model answer</summary>
      <p>{answer}</p>
      {code.length > 0 && <pre>{code.join("\n")}</pre>}
      <p>
        <b>Follow-up</b> · {card[4]}
      </p>
    </details>
  );
}
export function Plan({ s, lib, update }: Props) {
  const [focus, setFocus] = useState(() => next(s));
  const { w, d, b } = focus;
  const week = lib.weeks[w],
    done = count(s, w),
    key = [w, d, b].join("-");
  const card = lib.cards[week.q[d] - 1],
    page = week.p[d],
    exercise = lib.exercises[page - 2];
  const completed = lib.weeks.reduce((n, _, i) => n + count(s, i), 0);
  const visits = lib.weeks
    .flatMap((v) => v.p)
    .slice(0, w * 5 + d)
    .filter((p) => p === page).length;
  const passed = !!s.done[key];
  const headings = [
    card[2],
    exercise.title,
    week.tasks[d],
    "Prove it without notes",
    "You finished the plan",
  ];
  const targets = [
    "Explain the answer in English in 60–90 seconds. Close the model answer and handle the follow-up with one example.",
    (visits === 0
      ? "Write the simplest solution. Trace one sample and one edge case."
      : visits === 1
        ? "Write the second approach. Explain the improvement and trace all six cases."
        : "Write the third approach without notes. Check all six cases and explain a trade-off.") +
      (page < 23
        ? " State the time and space complexity."
        : " Explain ordering, ties or NULL handling."),
    "Spend 20 minutes building or drawing, then explain your result in 10 minutes. Record a test, decision or limitation below.",
  ];
  function jump(i: number) {
    const j = Array.from({ length: 15 }, (_, n) => n).find(
      (n) => !s.done[[i, Math.floor(n / 3), n % 3].join("-")],
    );
    setFocus(
      j === undefined
        ? { w: i, d: 4, b: 3 }
        : { w: i, d: Math.floor(j / 3), b: j % 3 },
    );
  }
  function toggle() {
    const changed = { ...s, done: { ...s.done }, passed: { ...s.passed } };
    if (passed) {
      delete changed.done[key];
      delete changed.passed[w];
    } else changed.done[key] = new Date().toISOString().slice(0, 10);
    update(changed);
    if (!passed) {
      const left = [0, 1, 2].find((i) => !changed.done[w + "-" + d + "-" + i]);
      setFocus(
        left !== undefined
          ? { w, d, b: left }
          : count(changed, w) === 15
            ? { w, d, b: 3 }
            : next(changed),
      );
    }
  }
  function gate() {
    const changed = { ...s, passed: { ...s.passed } };
    if (s.passed[w]) delete changed.passed[w];
    else changed.passed[w] = new Date().toISOString().slice(0, 10);
    update(changed);
    setFocus(next(changed));
  }
  return (
    <>
      <div className="hero">
        <div className="spread">
          <small>
            Week {w + 1} of 24 · {done}/15 blocks
          </small>
          <span>{completed} / 360 total</span>
        </div>
        <h2>{week.title}</h2>
        <progress max={360} value={completed} />
        <div className="line">
          <select
            aria-label="Week"
            value={w}
            onChange={(e) => jump(+e.target.value)}
          >
            {lib.weeks.map((v, i) => (
              <option key={i} value={i}>
                {s.passed[i] ? "✓ " : ""}
                {i + 1}. {v.title}
              </option>
            ))}
          </select>
          <button onClick={() => setFocus(next(s))}>Next unfinished →</button>
        </div>
      </div>
      <p>
        Busy day? Do one block. A full session is three blocks. Stop anytime and
        return to the first unfinished task.
      </p>
      <div className="line">
        {week.q.map((_, j) => (
          <button
            key={j}
            aria-pressed={d === j && b < 3}
            onClick={() =>
              setFocus({
                w,
                d: j,
                b: [0, 1, 2].find((i) => !s.done[w + "-" + j + "-" + i]) ?? 0,
              })
            }
          >
            Session {j + 1}{" "}
            {[0, 1, 2].every((i) => s.done[w + "-" + j + "-" + i]) ? "✓" : ""}
          </button>
        ))}
        <button aria-pressed={b === 3} onClick={() => setFocus({ w, d, b: 3 })}>
          Weekly check {s.passed[w] ? "✓" : ""}
        </button>
      </div>
      <section key={key}>
        {b < 3 && (
          <div className="spread">
            <div className="line">
              {["Explain", "Solve", "Apply"].map((t, i) => (
                <button
                  key={i}
                  aria-pressed={b === i}
                  onClick={() => setFocus({ w, d, b: i })}
                >
                  {s.done[w + "-" + d + "-" + i] ? "✓ " : i + 1 + ". "}
                  {t}
                </button>
              ))}
            </div>
            <Clock seconds={1800} />
          </div>
        )}
        <h2>{headings[b]}</h2>
        {b === 0 && <Answer card={card} />}
        {b === 1 && (
          <Solve key={key} index={page - 2} s={s} update={update} lib={lib} />
        )}
        {b < 3 && (
          <>
            <div className="target">
              <small>Pass this block</small>
              <p>{targets[b]}</p>
            </div>
            <textarea
              aria-label="Block notes"
              rows={3}
              maxLength={16000}
              value={s.notes[key] ?? ""}
              placeholder="Notes, code, scores or what to fix next…"
              onChange={(e) =>
                update({ ...s, notes: { ...s.notes, [key]: e.target.value } })
              }
            />
            <button className="primary" onClick={toggle}>
              {passed ? "Reopen block" : "I passed · Continue →"}
            </button>
          </>
        )}
        {b === 3 && (
          <>
            <p>{week.gate}</p>
            <textarea
              aria-label="Evidence"
              readOnly={!!s.passed[w]}
              rows={3}
              maxLength={16000}
              value={s.proof[w] ?? ""}
              placeholder="What did you demonstrate? Record your result."
              onChange={(e) =>
                update({ ...s, proof: { ...s.proof, [w]: e.target.value } })
              }
            />
            <button
              className="primary"
              onClick={gate}
              disabled={done < 15 || !s.proof[w]?.trim()}
            >
              {s.passed[w]
                ? "Reopen week"
                : done < 15
                  ? "Finish all 15 blocks first"
                  : "Pass week →"}
            </button>
          </>
        )}
        {b === 4 && (
          <p>
            Revisit weak questions in Mock interview or open an earlier session
            to repeat a block.
          </p>
        )}
      </section>
      <details>
        <summary>Week {w + 1} goal &amp; application task</summary>
        <p>{week.gate}</p>
        <p>{week.job}</p>
      </details>
    </>
  );
}
export function Library(props: Props & { sql?: boolean }) {
  const { s, lib, update } = props;
  const drafts =
    props.sql && s.sqlEngine === "azure" ? (s.azureDrafts ?? {}) : s.drafts;
  const start = props.sql ? 21 : 0,
    size = props.sql ? 6 : 21;
  const saved = props.sql ? s.lastSql : s.lastCs;
  const index =
    saved ??
    (s.currentProblem >= start && s.currentProblem < start + size
      ? s.currentProblem
      : start);
  const list = Array.from({ length: size }, (_, j) => start + j);
  const solved = list.filter((i) => drafts[i]?.solved).length;
  const nextOpen = list
    .map((_, j) => start + ((index - start + j + 1) % size))
    .find((i) => !drafts[i]?.solved);
  function choose(n: number) {
    update({ ...s, currentProblem: n, [props.sql ? "lastSql" : "lastCs"]: n });
  }
  return (
    <section className="coding">
      <div className="spread">
        <small>
          {props.sql ? "SQL queries" : "C# coding"} · {solved} of {size} solved
        </small>
        <Clock key={index} seconds={1800} />
      </div>
      {list.some((i) => drafts[i]?.debug?.notes.length) && (
        <details>
          <summary>Mistake notebook · review in Debug</summary>
          {list.map((i) =>
            drafts[i]?.debug?.notes.map((n, j) => (
              <p key={i + "-" + j}>
                <button onClick={() => choose(i)}>
                  {lib.exercises[i].title}
                </button>{" "}
                {n.category} ·{" "}
                {n.stage === 3
                  ? "Reviewed"
                  : new Date(
                      n.day + [1, 7, 30][n.stage] * 86400000,
                    ).toLocaleDateString()}{" "}
                · {n.text}
              </p>
            )),
          )}
        </details>
      )}
      {props.sql && (
        <p className="help">
          Run and submit with your selected engine. The step debugger uses
          SQLite.
          {!sqlPreview && (
            <button
              onClick={() =>
                download(
                  new Blob([JSON.stringify(lib.exercises.slice(21, 27))], {
                    type: "application/json",
                  }),
                  "sql-exercises.json",
                )
              }
            >
              Export SQL exercises
            </button>
          )}
        </p>
      )}
      <progress max={size} value={solved} />
      <div className="line">
        <select
          aria-label="Exercise"
          value={index}
          onChange={(e) => choose(+e.target.value)}
        >
          {list.map((i) => (
            <option key={i} value={i}>
              {drafts[i]?.solved ? "✓ " : drafts[i]?.code ? "• " : ""}
              {i - start + 1}. {lib.exercises[i].title}
            </option>
          ))}
        </select>
        <button
          onClick={() =>
            choose(
              start +
                ((index - start + 1 + Math.floor(Math.random() * (size - 1))) %
                  size),
            )
          }
        >
          Shuffle
        </button>
        <button onClick={() => choose(start + ((index - start + 1) % size))}>
          Next →
        </button>
        {nextOpen !== undefined && nextOpen !== index && (
          <button onClick={() => choose(nextOpen)}>Next unsolved</button>
        )}
      </div>
      <h2>{lib.exercises[index].title}</h2>
      <Solve key={index} {...props} index={index} />
    </section>
  );
}
export function Practice({ s, lib, update }: Props) {
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All"),
    [i, pick] = useState(s.lastQuestion - 1);
  const [now, setNow] = useState(() => Date.now());

  const matches = lib.cards.filter(([n, , q]) => {
    const r = s.ratings[n];
    return (
      (q.toLowerCase().includes(search.toLowerCase()) ||
        String(n) === search) &&
      (filter === "All" ||
        (filter === "Due" && r?.due <= now) ||
        (filter === "Weak" && r?.grade < 2) ||
        (filter === "Unseen" && !r))
    );
  });
  const card = matches[i % matches.length];
  const due = Object.values(s.ratings).filter((r) => r.due <= now).length;
  function move(to: number) {
    pick(to);
  }
  return (
    <section>
      <div className="spread">
        <small>
          {Object.keys(s.ratings).length} / 140 rated · {due} due
        </small>
        <Clock key={card?.[0]} seconds={90} />
      </div>
      <input
        type="search"
        aria-label="Search interview questions"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          move(0);
        }}
        placeholder="Search question or number"
      />
      <div className="line">
        {["All", "Due", "Weak", "Unseen"].map((v) => (
          <button
            key={v}
            aria-pressed={v === filter}
            onClick={() => {
              setFilter(v);
              setNow(Date.now());
              move(0);
            }}
          >
            {v}
          </button>
        ))}
        <button
          disabled={matches.length < 2}
          onClick={() =>
            move(
              (i + 1 + Math.floor(Math.random() * (matches.length - 1))) %
                matches.length,
            )
          }
        >
          Shuffle
        </button>
      </div>
      {card ? (
        <div key={card[0]}>
          <h2>
            Q{card[0]} · {card[2]}
          </h2>
          <textarea
            placeholder="Speak first or write your answer. Saved privately for this question."
            rows={4}
            aria-label="Practice answer"
            maxLength={4000}
            value={s.mockAnswers[card[0]] ?? ""}
            onChange={(e) =>
              update({
                ...s,
                lastQuestion: card[0],
                mockAnswers: { ...s.mockAnswers, [card[0]]: e.target.value },
              })
            }
          />
          <Answer card={card} />
          <p>
            Rate yourself after the follow-up. Independent answers return in 1,
            3, 7, 14 and 30 days.
          </p>
          <div className="line">
            {["Missed", "Needed help", "Got it"].map((label, g) => (
              <button
                key={g}
                className={g === 2 ? "primary" : ""}
                onClick={() => {
                  const time = Date.now();
                  setNow(time);
                  update({
                    ...score(s, card[0], g, time),
                    lastQuestion: matches[(i + 1) % matches.length][0],
                  });
                  move(
                    filter === "All" ||
                      (filter === "Weak" && g < 2) ||
                      (filter === "Due" && g === 0)
                      ? (i + 1) % matches.length
                      : i,
                  );
                }}
              >
                {label}
              </button>
            ))}
            <button onClick={() => move((i + 1) % matches.length)}>
              Skip →
            </button>
          </div>
        </div>
      ) : (
        <p>No matches here. Change the filter or search term.</p>
      )}
    </section>
  );
}
