// Server-side syntax highlighting with the CodeMirror parsers the studio
// already ships: no highlighter library and no client JavaScript.
import { StreamLanguage } from "@codemirror/language";
import { csharp } from "@codemirror/legacy-modes/mode/clike";
import { MSSQL } from "@codemirror/lang-sql";
import { classHighlighter, highlightCode } from "@lezer/highlight";

export type Token = { text: string; cls: string };

const parsers = {
  cs: StreamLanguage.define(csharp).parser,
  sql: MSSQL.language.parser,
};

/** Code split into lines of tokens; `cls` holds classHighlighter's tok-* classes. */
export function highlight(code: string, lang: "cs" | "sql"): Token[][] {
  const lines: Token[][] = [[]];
  highlightCode(
    code,
    parsers[lang].parse(code),
    classHighlighter,
    (text, cls) => lines[lines.length - 1].push({ text, cls }),
    () => lines.push([]),
  );
  return lines;
}
