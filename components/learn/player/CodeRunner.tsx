"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type RunnerLine = { text: string; note?: string };
export type RunnerBlock = {
  label: string;
  lang: "cs" | "sql" | "plain";
  lines: RunnerLine[];
  current?: number;
  onPick?: (i: number) => void;
};

const KEYWORDS: Record<RunnerBlock["lang"], Set<string>> = {
  cs: new Set(["var", "new", "out", "foreach", "in", "int", "string", "bool", "true", "false", "null", "return", "if", "else", "for"]),
  sql: new Set(
    "SELECT FROM JOIN INNER LEFT RIGHT FULL CROSS OUTER APPLY ON WHERE AND OR NOT EXISTS AS VALUES OPTION LOOP MERGE HASH ORDER BY TOP IS NULL".split(" "),
  ),
  plain: new Set(["for", "each", "in", "if", "else", "while", "output", "seek", "first", "next"]),
};
const TOKEN = /("(?:[^"\\]|\\.)*"|N?'(?:[^']|'')*')|(--.*$|\/\/.*$)|(\b\d+\b)|([A-Za-z_]\w*)|(\s+|.)/g;

/** A small tokenizer for code that changes in the browser (no highlighter shipped). */
function colorize(text: string, lang: RunnerBlock["lang"]): ReactNode[] {
  const out: ReactNode[] = [];
  let m: RegExpExecArray | null;
  let i = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    const [all, str, comment, num, word] = m;
    const keyword = word && KEYWORDS[lang].has(lang === "sql" ? word.toUpperCase() : word);
    const cls = str ? "tok-string" : comment ? "tok-comment" : num ? "tok-number" : keyword ? "tok-keyword" : "";
    out.push(cls ? <span key={i++} className={cls}>{all}</span> : all);
  }
  return out;
}

/**
 * The code the animation is running, with the current line highlighted and
 * kept in view. Beside the stage on wide screens (same height), right under it
 * on narrow ones, so the scene and its code are always on screen together.
 */
export function CodeRunner({ title, blocks }: { title: string; blocks: RunnerBlock[] }) {
  const box = useRef<HTMLDivElement>(null);
  const key = blocks.map((b) => b.current ?? -1).join(",");

  useEffect(() => {
    const c = box.current;
    const lines = c?.querySelectorAll<HTMLElement>('[data-current="true"]');
    if (!c || !lines?.length) return;
    const target = lines[lines.length - 1];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = target.offsetTop - c.clientHeight / 2 + target.clientHeight / 2;
    c.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }, [key]);

  return (
    <div className="relative min-w-0">
      <div className="panel flex max-h-[13rem] flex-col p-2.5 lg:absolute lg:inset-0 lg:max-h-none">
        <p className="mb-1.5 px-1 font-mono text-[0.7rem] uppercase tracking-widest text-muted">{title}</p>
        <div ref={box} className="relative min-h-0 flex-1 space-y-3 overflow-auto" data-lenis-prevent>
          {blocks.map((b) => (
            <div key={b.label}>
              {blocks.length > 1 ? <p className="mb-1 px-1 font-mono text-[0.65rem] text-muted">{b.label}</p> : null}
              <pre className="code !p-2 text-[0.78rem]">
                <code>
                  {b.lines.map((line, i) => {
                    const on = b.current === i;
                    const body = (
                      <>
                        <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{colorize(line.text, b.lang)}</span>
                        {line.note ? <span className="block pl-4 tok-comment">→ {line.note}</span> : null}
                      </>
                    );
                    return b.onPick ? (
                      <button
                        key={i}
                        type="button"
                        data-current={on}
                        onClick={() => b.onPick!(i)}
                        className={`line w-full text-left ${on ? "hl" : ""}`}
                      >
                        {body}
                      </button>
                    ) : (
                      <span key={i} data-current={on} className={`line ${on ? "hl" : ""}`}>
                        {body}
                      </span>
                    );
                  })}
                </code>
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
