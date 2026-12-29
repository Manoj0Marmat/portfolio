"use client";
import { useEffect, useState, useRef } from "react";
import { cards, type Card } from "./content";
import { matches } from "../lessons";
import {
  games,
  mix,
  deck,
  type Question,
  type Quest,
  type Attempt,
} from "./engine";
export const levels = ["Easy", "Medium", "Hard"];
type PlayProps = {
  q: Quest;
  game: number;
  close: () => void;
  submit: (e: Attempt) => void;
  daily?: boolean;
  offline?: boolean;
};
function pick(pool: Question[], q: Quest, avoid: boolean, weak: boolean) {
  const recent = new Set(
    q.history.slice(0, Math.min(pool.length - 1, 12)).map((x) => x.id),
  );
  const score = (a: Question) => {
    const v = q.memory[a.id];
    const perf = q.byTopic[a.topic];
    return (
      (avoid && recent.has(a.id) ? -1000 : 0) +
      (weak && perf && perf.count >= 3
        ? 3 * (1 - perf.right / perf.count)
        : 0) +
      (weak && v
        ? (v.due <= Date.now() ? 25 : 0) + Math.min(5, v.miss) - v.stage
        : 0)
    );
  };
  return mix(pool).sort((a, b) => score(b) - score(a))[0];
}
export function Game({ q, game, close, submit, daily, offline }: PlayProps) {
  const all: Card[] = [...cards, ...q.custom];
  const [options] = useState(() => deck(all, game));
  const [topic, setTopic] = useState("All"),
    [level, difficulty] = useState(-1),
    [limit, count] = useState(5),
    [minutes, time] = useState(game === 0 ? 1 : 0);
  const [avoid, rotate] = useState(true),
    [weak, adapt] = useState(true);
  const [item, show] = useState<Question>(),
    [finished, end] = useState(false),
    [round, advance] = useState(0),
    [right, points] = useState(0);
  const [deadline, setDeadline] = useState(0),
    [now, tick] = useState(() => Date.now());
  const [session] = useState(() => crypto.randomUUID());
  const [dueOnly, setDue] = useState(!!daily);
  const [started, startTime] = useState(0);
  const [paused, pause] = useState(0);
  const [revealed, reveal] = useState(false);
  const topics = [...new Set(options.map((i) => i.topic))];
  function filtered(items: Question[]) {
    return items.filter(
      (x) =>
        (topic === "All" || topic === x.topic) &&
        (level < 0 || x.level === level) &&
        (!dueOnly || q.memory[x.id]?.due <= now),
    );
  }
  const pool = filtered(options);
  const over = !!deadline && now >= deadline;
  useEffect(() => {
    if (!deadline || finished || over) return;
    const timer = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(timer);
  }, [deadline, finished, over]);
  useEffect(() => {
    let hidden = 0;
    function visibility() {
      if (document.hidden) hidden = Date.now();
      else if (hidden) {
        pause((n) => n + Date.now() - hidden);
        hidden = 0;
        tick(Date.now());
      }
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  function next() {
    const list = filtered([3, 13].includes(game) ? deck(all, game) : options);
    if (!list.length || (game !== 0 && limit > 0 && round >= limit)) {
      end(true);
      return;
    }
    const now = Date.now();
    if (!item) {
      tick(now);
      setDeadline(minutes ? now + minutes * 60000 : 0);
    }
    const chosen = pick(list, q, avoid, weak);
    show({
      ...chosen,
      options: chosen.kind === "bug" ? chosen.options : mix(chosen.options),
    });
    startTime(now);
    pause(0);
    reveal(false);
  }
  const timed = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0;
  const showLimit = game === 0 ? 0 : limit;
  if (!item)
    return (
      <article className="dqPanel">
        <small>
          {offline
            ? "Offline · local queue"
            : daily
              ? "Due for review"
              : "Configure a session"}
        </small>
        <h2>{games[game]}</h2>
        <div className="dqFields">
          <label>
            Technology
            <select
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                difficulty(-1);
              }}
            >
              <option>All</option>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Difficulty
            <select value={level} onChange={(e) => difficulty(+e.target.value)}>
              <option value={-1}>Mixed</option>
              {levels.map(
                (l, i) =>
                  options.some(
                    (x) =>
                      x.level === i && (topic === "All" || x.topic === topic),
                  ) && (
                    <option key={l} value={i}>
                      {l}
                    </option>
                  ),
              )}
            </select>
          </label>
          {game !== 0 && (
            <>
              <label>
                Questions · 0 for unlimited
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={limit}
                  onChange={(e) =>
                    count(
                      Math.min(1000, Math.max(0, Math.floor(+e.target.value))),
                    )
                  }
                />
              </label>
              <label>
                Session timer
                <select value={minutes} onChange={(e) => time(+e.target.value)}>
                  {[0, 1, 5, 10, 20].map((v) => (
                    <option value={v} key={v}>
                      {v ? v + " minutes" : "No timer"}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
        {game === 0 && (
          <p>Answer as many questions as you can in 60 seconds.</p>
        )}
        <div className="line">
          <button aria-pressed={weak} onClick={() => adapt(!weak)}>
            Prioritize weak topics
          </button>
          <button aria-pressed={avoid} onClick={() => rotate(!avoid)}>
            Avoid recent repeats
          </button>
          <button aria-pressed={dueOnly} onClick={() => setDue(!dueOnly)}>
            Due only
          </button>
        </div>
        <p>{pool.length} available · Short decks repeat when exhausted.</p>
        <div className="line">
          <button className="primary" disabled={!pool.length} onClick={next}>
            Start playing
          </button>
          <button onClick={close}>Back</button>
        </div>
      </article>
    );
  if (finished || over)
    return (
      <article className="dqPanel">
        <small>{over ? "Time’s up" : "Session complete"}</small>
        <h2>
          {right} of {round} correct
        </h2>
        <p>
          {round ? Math.round((right / round) * 100) : 0}% accuracy · Missed
          questions return in 10 minutes.
        </p>
        <button className="primary" onClick={close}>
          Back to games
        </button>
      </article>
    );
  return (
    <article className="dqPanel">
      <div className="spread">
        <small>
          {games[game]} · {item.topic} · {levels[item.level]}
        </small>
        <button onClick={() => end(true)}>End session</button>
      </div>
      <div className="spread">
        <b>
          {right} correct · {round} answered{showLimit ? " / " + showLimit : ""}
        </b>
        {deadline > 0 && (
          <b>
            {Math.floor(timed / 60)}:{String(timed % 60).padStart(2, "0")}
          </b>
        )}
      </div>
      {showLimit > 0 && <progress value={round} max={showLimit} />}
      <QuestionView
        key={started + "-" + item.id}
        item={item}
        done={revealed}
        answer={(ok, hint) => {
          if (revealed || (deadline && Date.now() >= deadline)) return;
          const at = Date.now();
          submit({
            token: crypto.randomUUID(),
            id: item.id,
            topic: item.topic,
            level: item.level,
            ok,
            ms: Math.min(300000, Math.max(0, at - started - paused)),
            game,
            hint,
            at,
            session,
          });
          points(right + Number(ok));
          advance(round + 1);
          reveal(true);
        }}
      />
      {revealed && (
        <button className="primary dqNext" onClick={next}>
          {showLimit && round >= showLimit ? "Finish" : "Next question →"}
        </button>
      )}
    </article>
  );
}
function QuestionView({
  item,
  done,
  answer,
}: {
  item: Question;
  done: boolean;
  answer: (ok: boolean, hint: boolean) => void;
}) {
  const [selected, set] = useState<string[]>([]),
    [hint, help] = useState(false),
    [correct, judge] = useState(false),
    [entry, type] = useState("");
  const locked = useRef(false);
  const order = item.kind === "order",
    memory = item.kind === "memory";
  const expected: string[] =
    order || memory ? JSON.parse(item.answer) : [item.answer];
  function check(ok: boolean) {
    if (locked.current) return;
    locked.current = true;
    judge(ok);
    answer(ok, hint);
  }
  function select(value: string) {
    if (done) return;
    const list = [...selected, value];
    set(list);
    if (!order && !memory) check(value === item.answer);
  }
  return (
    <div className="dqRound">
      <h3>{item.prompt}</h3>
      {order && (
        <p>Tap each piece in order. Tap a selected piece to undo from there.</p>
      )}
      {item.code && <pre>{item.code}</pre>}
      {memory && (
        <p>
          Find the use for <b>{item.pairs?.[selected.length] ?? "each term"}</b>
        </p>
      )}
      {(order || memory) &&
        selected.map((s, i) => (
          <button
            className="dqChoice"
            key={i}
            disabled={done}
            onClick={() => set(selected.slice(0, i))}
          >
            {item.pairs?.[i] ?? i + 1} → {s}
          </button>
        ))}
      {item.kind === "type" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check(
              matches(item.topic === "C#" ? "cs" : "sql", entry, item.answer),
            );
          }}
        >
          <input
            aria-label="Missing syntax"
            value={entry}
            disabled={done}
            onChange={(e) => type(e.target.value)}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
          />
          <button disabled={done || !entry.trim()}>Check answer</button>
        </form>
      ) : (
        item.options.map((s, i) => (
          <button
            key={i}
            className={
              "dqChoice " +
              (done && !order && !memory
                ? s === item.answer
                  ? "dqGood"
                  : selected.includes(s)
                    ? "dqBad"
                    : ""
                : "")
            }
            disabled={done || selected.includes(s)}
            onClick={() => select(s)}
          >
            {item.kind === "bug" ? i + 1 + ". " : ""}
            {s}
          </button>
        ))
      )}
      {(order || memory) && !done && (
        <div className="line">
          <button
            disabled={selected.length !== expected.length}
            onClick={() => check(JSON.stringify(selected) === item.answer)}
          >
            {memory ? "Check pairs" : "Check order"}
          </button>
          <button onClick={() => set([])}>Reset</button>
        </div>
      )}
      {!done && (
        <div className="line">
          <button onClick={() => help(true)}>Hint</button>
          <button onClick={() => check(false)}>Show answer</button>
        </div>
      )}
      {hint && !done && (
        <p>
          {order || memory
            ? "First match: " + expected[0]
            : "Starts with “" + item.answer.slice(0, 1) + "”"}
        </p>
      )}
      {done && (
        <div
          role="status"
          className={"dqFeedback " + (correct ? "dqGood" : "dqBad")}
        >
          <b>{correct ? "Correct" : "Review this"}</b>
          <pre>
            {expected
              .map((v, i) => (memory ? item.pairs?.[i] + " → " : "") + v)
              .join("\n")}
          </pre>
          <p>{item.why}</p>
        </div>
      )}
    </div>
  );
}
