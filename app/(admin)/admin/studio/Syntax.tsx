"use client";
import { sqlPreview } from "./sqlPreview";
import { SqlChoice } from "./SqlChoice";
import { SyntaxEditor } from "./SyntaxEditor";
import { useState } from "react";
import type { Props } from "./Studio";
import { catalog, matches, type Language, type Lesson } from "./lessons";

const fresh = { stage: 0, due: 0, star: false };
export function Syntax({ s, update }: Props) {
  const state: NonNullable<typeof s.syntax> = s.syntax ?? {
    language: "cs" as const,
    cs: "",
    sql: "",
    reviews: {},
  };
  const lang = state.language;
  const azure = lang === "sql" && s.sqlEngine === "azure";
  const cards = catalog[lang];
  const [query, search] = useState("");
  const [group, filter] = useState("");
  const [pool, choose] = useState("All");
  const [now, tick] = useState(() => Date.now());
  const [recall, quiz] = useState(false);
  const progress = (x: Lesson) => state.reviews[x.id] ?? fresh;
  const due = (x: Lesson) => progress(x).due > 0 && progress(x).due <= now;
  const groups = [...new Set(cards.map((c) => c.group))];
  const list = cards.filter(
    (x) =>
      (!group || x.group === group) &&
      (pool === "All" ||
        (pool === "Saved" && progress(x).star) ||
        (pool === "Due" && due(x)) ||
        (pool === "New" && !progress(x).due)) &&
      [x.name, x.use, x.group, x.answer, x.pattern]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const current = list.find((x) => x.id === state[lang]) ?? list[0];
  const at = list.indexOf(current);
  const seen = cards.filter((c) => progress(c).stage > 0).length;
  function save(changes: Partial<typeof state>) {
    update({ ...s, syntax: { ...state, ...changes } });
  }
  function reset() {
    search("");
    filter("");
    choose("All");
  }
  function change(l: Language) {
    reset();
    quiz(false);
    save({ language: l });
  }
  function move(i: number) {
    save({ [lang]: list[(i + list.length) % list.length].id });
  }
  function rate(ok: boolean, t: number) {
    tick(t);
    const old = progress(current);
    const stage = ok ? Math.min(old.stage + 1, 5) : 0;
    const delay = ok ? [1, 3, 7, 14, 30][stage - 1] * 86400000 : 600000;
    save({
      [lang]: list[(at + 1) % list.length].id,
      reviews: {
        ...state.reviews,
        [current.id]: { ...old, stage, due: t + delay },
      },
    });
  }
  return (
    <section className="syntax">
      <div className="spread">
        <h2>Syntax trainer</h2>
        <div className="line">
          {!sqlPreview && (
            <button aria-pressed={lang === "cs"} onClick={() => change("cs")}>
              C#
            </button>
          )}
          <button aria-pressed={lang === "sql"} onClick={() => change("sql")}>
            SQL Server
          </button>
        </div>
      </div>
      <div className="spread">
        <small>
          {seen} / {cards.length} recalled · {cards.filter(due).length} due
        </small>
        <div className="line">
          <button aria-pressed={!recall} onClick={() => quiz(false)}>
            Learn
          </button>
          <button aria-pressed={recall} onClick={() => quiz(true)}>
            Recall
          </button>
        </div>
      </div>
      {lang === "sql" && <SqlChoice s={s} update={update} />}
      <progress max={cards.length} value={seen} />
      <div className="lessonFilters">
        <input
          type="search"
          aria-label="Search syntax"
          placeholder={
            lang === "cs"
              ? "Find a method or task…"
              : "Find a function or clause…"
          }
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Topic"
          value={group}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All topics</option>
          {groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select
          aria-label="Review list"
          value={pool}
          onChange={(e) => {
            tick(Date.now());
            choose(e.target.value);
          }}
        >
          {["All", "New", "Saved", "Due"].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      {current ? (
        <article>
          <div className="spread">
            <small>
              {current.group} · {at + 1} / {list.length}
            </small>
            <button
              aria-pressed={progress(current).star}
              onClick={() =>
                save({
                  [lang]: current.id,
                  reviews: {
                    ...state.reviews,
                    [current.id]: {
                      ...progress(current),
                      star: !progress(current).star,
                    },
                  },
                })
              }
            >
              {progress(current).star ? "★ Saved" : "☆ Save"}
            </button>
          </div>
          <LessonBody
            key={current.id + recall + progress(current).due}
            card={current}
            recall={recall}
            lang={lang}
            rate={rate}
            practice={() => quiz(true)}
          />
          {!recall && (
            <SyntaxEditor
              key={current.id + azure}
              azure={azure}
              card={current}
              draft={s.syntax?.editors?.[current.id] ?? {}}
              edit={(draft) =>
                save({
                  [lang]: current.id,
                  editors: { ...s.syntax?.editors, [current.id]: draft },
                })
              }
            />
          )}
          <div className="spread">
            <button disabled={list.length < 2} onClick={() => move(at - 1)}>
              ← Previous
            </button>
            <button
              disabled={list.length < 2}
              onClick={() =>
                move(at + 1 + Math.floor(Math.random() * (list.length - 1)))
              }
            >
              Shuffle
            </button>
            <button disabled={list.length < 2} onClick={() => move(at + 1)}>
              Next →
            </button>
          </div>
          {progress(current).due > 0 && (
            <p className="help">
              Next review · {new Date(progress(current).due).toLocaleString()}
            </p>
          )}
        </article>
      ) : (
        <div className="target">
          <p>
            {pool === "Due"
              ? "No reviews due for this selection."
              : "No matching cards."}
          </p>
          <button onClick={reset}>Show all cards</button>
        </div>
      )}
      <details>
        <summary>How recall works</summary>
        <p>
          Type the missing fragment. This checks the displayed pattern, not
          every equivalent solution. Spacing is flexible. C# names are
          case-sensitive. SQL keywords can use either case. Review a miss in 10
          minutes and successful recalls after 1, 3, 7, 14 and 30 days.
        </p>
      </details>
    </section>
  );
}
function LessonBody({
  card,
  lang,
  recall,
  practice,
  rate,
}: {
  card: Lesson;
  lang: Language;
  recall: boolean;
  practice: () => void;
  rate: (ok: boolean, t: number) => void;
}) {
  const [entry, type] = useState("");
  const [result, set] = useState<"miss" | "correct" | "shown" | null>(null);
  const [hint, hints] = useState(false);
  const shown = !recall || result === "shown" || result === "correct";
  return (
    <>
      <h2>{recall ? card.use : card.name}</h2>
      {!recall && <p>{card.use}</p>}
      {shown && (
        <div className="pattern">
          <small>Syntax</small>
          <code>{card.pattern}</code>
        </div>
      )}
      <pre>
        <code>
          {card.before}
          <mark>{shown ? card.answer : "  ____  "}</mark>
          {card.after}
        </code>
      </pre>
      {shown && (
        <>
          <div className="lessonResult">
            <small>
              {lang === "sql"
                ? "SQL Server illustration · see sample rows below for the editor"
                : "Expected result"}
            </small>
            <p>{card.result}</p>
          </div>
          <p className="lessonTip">{card.tip}</p>
        </>
      )}
      {!recall ? (
        <div className="line">
          <button className="primary" onClick={practice}>
            Try from memory
          </button>
        </div>
      ) : (
        <>
          {!shown && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (entry.trim())
                  set(matches(lang, entry, card.answer) ? "correct" : "miss");
              }}
            >
              <label>
                Fill the highlighted gap
                <input
                  value={entry}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(e) => {
                    type(e.target.value);
                    set(null);
                  }}
                  maxLength={512}
                />
              </label>
              {hint && <p>Hint · {card.name}</p>}
              <div className="line">
                <button className="primary" disabled={!entry.trim()}>
                  Check
                </button>
                <button type="button" onClick={() => hints(true)}>
                  Hint
                </button>
                <button type="button" onClick={() => set("shown")}>
                  Show answer
                </button>
              </div>
            </form>
          )}
          <p role="status">
            {result === "miss"
              ? "Different from this pattern. Try again or reveal the example."
              : result === "correct"
                ? "Correct."
                : " "}
          </p>
          {shown && (
            <div className="line">
              <button onClick={() => rate(false, Date.now())}>
                Review in 10 min
              </button>
              {result === "correct" && (
                <button
                  className="primary"
                  onClick={() => rate(true, Date.now())}
                >
                  Remembered · next
                </button>
              )}
              <button
                onClick={() => {
                  type("");
                  set(null);
                  hints(false);
                }}
              >
                Retry
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
