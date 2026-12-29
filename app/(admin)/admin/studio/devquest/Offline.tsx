import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Game } from "./Game";
import { fresh, games, record, eventSchema, type Attempt } from "./engine";
import "../studio.css";
import "./quest.css";
function Offline() {
  const [game, pick] = useState(-1);
  const [error, fail] = useState("");
  const [events, set] = useState<Attempt[]>(() => {
    try {
      return eventSchema
        .array()
        .max(500)
        .parse(JSON.parse(localStorage.getItem("dq-outbox") ?? "[]"));
    } catch {
      return [];
    }
  });
  const q = events.reduce(record, fresh());
  function submit(e: Attempt) {
    const list = [...events, e];
    set(list);
    try {
      if (list.length > 500) throw Error();
      localStorage.setItem("dq-outbox", JSON.stringify(list));
    } catch {
      fail(
        "Offline storage full or unavailable. Reconnect to save further answers.",
      );
    }
  }
  return (
    <main className="studio dq">
      <small>DevQuest · Offline practice</small>
      <h1>Keep learning</h1>
      <p>
        Public sample deck only. {events.length} pending answers on this device.
        Reconnect and sign in to sync.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="line">
        <button onClick={() => location.reload()}>Reconnect</button>
      </div>
      {game < 0 ? (
        <div className="dqGames">
          {games.map((name, i) => (
            <button key={name} onClick={() => pick(i)}>
              {name}
            </button>
          ))}
        </div>
      ) : (
        <Game
          q={q}
          game={game}
          offline
          close={() => pick(-1)}
          submit={submit}
        />
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Offline />);
