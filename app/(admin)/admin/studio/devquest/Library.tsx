import { useState } from "react";
import { cards, topics, type Card } from "./content";
import type { Quest } from "./engine";
type Props = { q: Quest; save: (q: Quest) => void };
export function Learn({ q, save, play }: { play: () => void } & Props) {
  const all = [...cards, ...q.custom];
  const [term, search] = useState(""),
    [topic, filter] = useState("All");
  const list = all.filter(
    (x) =>
      (topic === "All" || x.topic === topic) &&
      [x.term, x.use, x.example]
        .join(" ")
        .toLowerCase()
        .includes(term.toLowerCase()),
  );
  const index = Math.max(
      0,
      list.findIndex((x) => x.id === q.last),
    ),
    card = list[index];
  function move(offset: number) {
    save({ ...q, last: list[(index + list.length + offset) % list.length].id });
  }
  return (
    <div className="dqPanel">
      <div className="spread">
        <h2>Learn one idea</h2>
        <button onClick={play}>Quick practice</button>
      </div>
      <div className="dqFields">
        <select
          value={topic}
          aria-label="Learning topic"
          onChange={(e) => filter(e.target.value)}
        >
          {["All", ...topics].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          placeholder="Search concepts…"
          type="search"
          aria-label="Search concepts"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {card ? (
        <div key={card.id}>
          <small>
            {card.topic} · {index + 1} / {list.length}
          </small>
          <h2>{card.term}</h2>
          <p>{card.use}</p>
          <pre>{card.example}</pre>
          <p>{card.why}</p>
          <div className="line">
            <button onClick={() => move(-1)}>Previous</button>
            <button className="primary" onClick={() => move(1)}>
              Next idea →
            </button>
          </div>
          <details>
            <summary>Jump to a concept</summary>
            <select
              aria-label="Choose concept"
              value={card.id}
              onChange={(e) => save({ ...q, last: e.target.value })}
            >
              {list.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.term}
                </option>
              ))}
            </select>
          </details>
        </div>
      ) : (
        <p>No matches. Try a shorter term.</p>
      )}
    </div>
  );
}
export function Manage({ q, save }: Props) {
  const blank: Card = {
    id: "",
    term: "",
    topic: "C#",
    use: "",
    example: "",
    why: "",
  };
  const [edit, set] = useState(blank);
  return (
    <div className="dqPanel">
      <small>Private deck · {q.custom.length}/200</small>
      <h2>My questions</h2>
      <p>
        Cards appear in Learn, Quick Practice, Concept Battle, Memory Match and
        Rapid Fire. Use one unambiguous answer.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const id = edit.id || crypto.randomUUID();
          save({
            ...q,
            custom: [...q.custom.filter((c) => c.id !== id), { ...edit, id }],
          });
          set(blank);
        }}
      >
        <label>
          Subject
          <select
            value={edit.topic}
            onChange={(e) => set({ ...edit, topic: e.target.value })}
          >
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {(["term", "use", "example", "why"] as const).map((k, i) => (
          <label key={k}>
            {
              [
                "Answer or concept",
                "Question",
                "Example (optional)",
                "Explanation",
              ][i]
            }
            <textarea
              required={i !== 2}
              rows={i === 2 ? 4 : 2}
              value={edit[k]}
              maxLength={[100, 350, 1000, 500][i]}
              onChange={(e) => set({ ...edit, [k]: e.target.value })}
            />
          </label>
        ))}
        <div className="line">
          <button
            className="primary"
            disabled={
              !edit.term.trim() ||
              !edit.use.trim() ||
              !edit.why.trim() ||
              (!edit.id && q.custom.length >= 200)
            }
          >
            {edit.id ? "Update question" : "Add question"}
          </button>
          <button type="button" onClick={() => set(blank)}>
            Clear
          </button>
        </div>
      </form>
      {q.custom.map((c) => (
        <div key={c.id} className="spread">
          <b>{c.term}</b>
          <button onClick={() => set(c)}>Edit</button>
          <button
            onClick={() => {
              if (confirm("Delete this question?")) {
                const memory = { ...q.memory };
                delete memory[c.id];
                save({
                  ...q,
                  memory,
                  custom: q.custom.filter((x) => x.id !== c.id),
                });
                set(blank);
              }
            }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
