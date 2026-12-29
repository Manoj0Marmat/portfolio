"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import type { Props } from "../Studio";
import { cards } from "./content";
import { fresh, record, games, rules, type Quest } from "./engine";
import { Game } from "./Game";
import { Stats, metrics, accuracy } from "./Stats";
import { Device } from "./Device";
import { Learn, Manage } from "./Library";
const Labs = dynamic(() => import("./Labs"), { ssr: false });
const tabs = ["Home", "Learn", "Play", "Stats", "Labs", "My cards"];
export default function QuestHome({
  s,
  update,
  status,
}: Props & { status: string }) {
  const [tab, open] = useState(0),
    [game, select] = useState(-1),
    [daily, review] = useState(false),
    [now, tick] = useState(() => Date.now());
  const q = s.quest ?? fresh(),
    { total, today, streak, due } = metrics(q, now);
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  function save(value: Quest) {
    update({ ...s, quest: value });
  }
  function navigate(i: number) {
    open(i);
    select(-1);
    review(false);
  }
  function play(i: number, revision = false) {
    open(2);
    select(i);
    review(revision);
  }
  const dailyGame = [3, 1, 6, 9, 12, 14, 8][new Date(now).getDay()];
  const xp = total.xp;
  const dueCards = [...cards, ...q.custom].filter(
    (x) => q.memory[x.id]?.due <= now,
  );
  const dueGames = [
    ...new Set(
      Object.keys(q.memory)
        .filter((k) => /^g\d+-/.test(k) && q.memory[k].due <= now)
        .map((k) => Number(k.split("-")[0].slice(1))),
    ),
  ];
  const weak = Object.entries(q.byTopic).sort(
    ([, a], [, b]) => a.right / a.count - b.right / b.count,
  )[0];
  return (
    <div className="dq">
      <nav aria-label="DevQuest">
        {tabs.map((name, i) => (
          <button
            key={name}
            aria-pressed={tab === i}
            onClick={() => navigate(i)}
          >
            {name}
          </button>
        ))}
      </nav>
      {tab === 0 && (
        <>
          <div className="dqHero">
            <div>
              <small>Daily mission · {streak} day streak</small>
              <h2>
                {today.count >= q.goal
                  ? "Daily goal reached"
                  : q.goal - today.count + " answers to go"}
              </h2>
              <p>
                {today.count} today · {accuracy(today)} correct
              </p>
              <div className="line">
                <button className="primary" onClick={() => play(15)}>
                  Quick practice →
                </button>
                <button onClick={() => play(dailyGame)}>
                  {games[dailyGame]}
                </button>
              </div>
            </div>
            <div
              className="dqRing"
              style={{
                background:
                  "conic-gradient(#86efcf " +
                  Math.min(100, (100 * today.count) / q.goal) +
                  "%,#294149 0)",
              }}
            >
              <strong>
                {Math.min(100, Math.round((100 * today.count) / q.goal))}%
              </strong>
            </div>
          </div>
          <div className="dqMetrics">
            {[
              ["Level", 1 + Math.floor(xp / 250)],
              ["Total XP", xp],
              ["Answered", total.count],
              ["Due", due],
            ].map(([k, v]) => (
              <button
                key={k}
                onClick={() =>
                  k === "Due" && (dueCards.length || dueGames.length)
                    ? play(dueCards.length ? 15 : dueGames[0], true)
                    : navigate(3)
                }
              >
                <small>{k}</small>
                <b>{v}</b>
              </button>
            ))}
          </div>
          <div className="dqPanel">
            <small>Next up</small>
            <h3>
              {due
                ? "Revisit a previous challenge"
                : weak
                  ? "Strengthen " + weak[0]
                  : "Start with five quick questions"}
            </h3>
            <p>
              {due
                ? "Choose a due session to practise earlier answers."
                : weak
                  ? "Your lowest accuracy so far is " +
                    accuracy(weak[1]) +
                    ". Enable weak topics to prioritize difficult cards."
                  : "Mix ten subjects or focus on a single skill. Answers save as you play."}
            </p>
            <div className="line">
              {dueCards.length > 0 && (
                <button onClick={() => play(15, true)}>
                  Review {dueCards.length} concepts
                </button>
              )}
              {dueGames.map((i) => (
                <button key={i} onClick={() => play(i, true)}>
                  Review {games[i]}
                </button>
              ))}
              <button onClick={() => navigate(1)}>
                Learn · {cards.length + q.custom.length} cards
              </button>
              <button onClick={() => navigate(2)}>All games</button>
            </div>
          </div>
        </>
      )}
      {tab === 1 && <Learn q={q} save={save} play={() => play(15)} />}
      {tab === 2 &&
        (game < 0 ? (
          <>
            <div className="spread">
              <h2>Choose a game</h2>
              <button className="primary" onClick={() => play(15)}>
                Quick practice
              </button>
            </div>
            <div className="dqGames">
              {games.slice(0, 15).map((name, i) => (
                <button key={name} onClick={() => play(i)}>
                  <small>
                    {String(i + 1).padStart(2, "0")} · {q.byGame[i]?.count ?? 0}{" "}
                    played
                  </small>
                  <b>{name}</b>
                  <span>{rules[i]}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <Game
            key={game}
            game={game}
            daily={daily}
            q={q}
            close={() => navigate(2)}
            submit={(e) => {
              tick(e.at);
              save(record(q, e));
            }}
          />
        ))}
      {tab === 3 && <Stats q={q} now={now} />}
      {tab === 4 && <Labs q={q} save={save} />}
      {tab === 5 && <Manage q={q} save={save} />}
      <div hidden={tab !== 0}>
        <Device q={q} save={save} status={status} />
      </div>
    </div>
  );
}
