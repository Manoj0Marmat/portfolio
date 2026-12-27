import { useState } from "react";
import type { Resume } from "./model";
import { download, type Props } from "./Studio";
import { lines } from "./exports";

export function Editor({ s, update }: Props) {
  const [index, choose] = useState(0),
    [busy, setBusy] = useState(""),
    [error, setError] = useState("");
  const i = Math.min(index, s.resumes.length - 1),
    r = s.resumes[i];
  function patch(change: Partial<Resume>) {
    update({
      ...s,
      resumes: s.resumes.map((v, j) => (i === j ? { ...v, ...change } : v)),
    });
  }
  function copy() {
    choose(s.resumes.length);
    update({
      ...s,
      resumes: [...s.resumes, { ...r, label: r.label + " copy" }],
    });
  }
  async function save(type: string) {
    setBusy(type);
    setError("");
    try {
      const { makePdf, makeWord } = await import("./exports");
      const content =
        type === "pdf"
          ? await makePdf(r)
          : type === "docx"
            ? await makeWord(r)
            : new Blob(
                [
                  lines(r)
                    .map((v) => v.text)
                    .join("\n"),
                ],
                { type: "text/plain" },
              );
      const file = (r.name + " " + r.label)
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .slice(0, 120);
      download(content, file + "." + type);
    } catch {
      setError(
        "Could not export this file. For characters outside the Latin alphabet use DOCX or TXT.",
      );
    } finally {
      setBusy("");
    }
  }
  return (
    <>
      <section>
        <small>Private drafts · Separate from the public CV</small>
        <h2>Tailor your résumé</h2>
        <p>
          Duplicate a draft before tailoring it to a job. Your personal notes
          and draft label stay out of the document.
        </p>
        <div className="line">
          <select
            value={i}
            aria-label="Draft"
            onChange={(e) => choose(+e.target.value)}
          >
            {s.resumes.map((v, j) => (
              <option key={j} value={j}>
                {v.label || "Untitled"} · {j + 1}
              </option>
            ))}
          </select>
          <button disabled={s.resumes.length >= 30} onClick={copy}>
            Duplicate
          </button>
          <button
            disabled={s.resumes.length === 1}
            onClick={() => {
              if (confirm("Remove this private draft?")) {
                choose(0);
                update({ ...s, resumes: s.resumes.filter((_, j) => j !== i) });
              }
            }}
          >
            Remove draft
          </button>
        </div>
        <div className="line">
          {["pdf", "docx", "txt"].map((type) => (
            <button
              key={type}
              className={type === "pdf" ? "primary" : ""}
              disabled={!!busy || !r.name.trim()}
              onClick={() => void save(type)}
            >
              {busy === type ? "Preparing…" : "Download " + type.toUpperCase()}
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
      </section>
      <div className="two" key={i}>
        <section>
          <h3>Edit content</h3>
          {(["label", "name", "role", "contact"] as const).map((k) => (
            <label key={k}>
              {
                {
                  label: "Draft name",
                  name: "Full name",
                  role: "Target role",
                  contact: "Contact information",
                }[k]
              }
              {k === "contact" ? (
                <textarea
                  rows={4}
                  maxLength={16000}
                  value={r[k]}
                  onChange={(e) => patch({ [k]: e.target.value })}
                />
              ) : (
                <input
                  value={r[k]}
                  maxLength={180}
                  onChange={(e) => patch({ [k]: e.target.value })}
                />
              )}
            </label>
          ))}
          <p>
            One item per line. Start a bullet with “- ”. Separate employer and
            role with two spaces, a hyphen and two spaces.
          </p>
          {r.sections.map((sec, j) => {
            const modify = (key: "body" | "title", v: string) =>
              patch({
                sections: r.sections.map((x, k) =>
                  j === k ? { ...x, [key]: v } : x,
                ),
              });
            function move(to: number) {
              const a = [...r.sections];
              [a[j], a[to]] = [a[to], a[j]];
              patch({ sections: a });
            }
            return (
              <details key={j}>
                <summary>{sec.title || "New section"}</summary>
                <input
                  aria-label="Heading"
                  maxLength={160}
                  value={sec.title}
                  onChange={(e) => modify("title", e.target.value)}
                />
                <textarea
                  aria-label="Section text"
                  rows={12}
                  maxLength={16000}
                  value={sec.body}
                  onChange={(e) => modify("body", e.target.value)}
                />
                <div className="line">
                  <button disabled={!j} onClick={() => move(j - 1)}>
                    Move up
                  </button>
                  <button
                    disabled={j === r.sections.length - 1}
                    onClick={() => move(j + 1)}
                  >
                    Down
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Remove this section?"))
                        patch({
                          sections: r.sections.filter((_, k) => k !== j),
                        });
                    }}
                  >
                    Remove
                  </button>
                </div>
              </details>
            );
          })}
          <button
            disabled={r.sections.length >= 30}
            onClick={() =>
              patch({ sections: [...r.sections, { title: "", body: "" }] })
            }
          >
            + Add section
          </button>
        </section>
        <div className="paper">
          {lines(r).map(({ kind, text }, j) => (
            <div key={j} className={kind}>
              {text}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
