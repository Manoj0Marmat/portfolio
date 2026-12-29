"use client";
import { sqlPreview } from "./sqlPreview";
import { useEffect, useRef, useLayoutEffect, useState } from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  lineNumbers,
  highlightActiveLine,
  keymap,
  drawSelection,
} from "@codemirror/view";
import {
  indentWithTab,
  defaultKeymap,
  history,
  historyKeymap,
  undo,
  redo,
  indentMore,
  indentLess,
} from "@codemirror/commands";
import {
  bracketMatching,
  StreamLanguage,
  indentUnit,
} from "@codemirror/language";
import { csharp } from "@codemirror/legacy-modes/mode/clike";
import { MSSQL, sql } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";

export default function CodePad({
  value,
  onEdit,
  isSql,
  sandbox = false,
  azure = false,
}: {
  value: string;
  onEdit: (v: string) => void;
  isSql: boolean;
  sandbox?: boolean;
  azure?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const latest = useRef(onEdit);
  const initial = useRef(value);
  const [large, setLarge] = useState(false);
  const [warning, setWarning] = useState(false);
  useLayoutEffect(() => {
    latest.current = onEdit;
  });
  useEffect(() => {
    const view = new EditorView({
      parent: box.current!,
      doc: initial.current,
      extensions: [
        oneDark,
        lineNumbers(),
        history(),
        highlightActiveLine(),
        drawSelection(),
        bracketMatching(),
        EditorView.lineWrapping,
        indentUnit.of("    "),
        isSql ? sql({ dialect: MSSQL }) : StreamLanguage.define(csharp),
        EditorView.contentAttributes.of({
          "aria-label": sandbox ? "Syntax code" : "Solution editor",
          spellcheck: "false",
          autocapitalize: "off",
          autocorrect: "off",
          autocomplete: "off",
        }),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        EditorState.transactionFilter.of((tr) => {
          if (tr.newDoc.length > 16000) {
            setWarning(true);
            return [];
          }
          return tr;
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) {
            setWarning(false);
            latest.current(u.state.doc.toString());
          }
        }),
      ],
    });
    editor.current = view;
    return () => {
      editor.current = null;
      view.destroy();
    };
  }, [isSql, sandbox]);
  function command(label: string) {
    const v = editor.current;
    if (!v) return;
    v.focus();
    if (label === "Undo") undo(v);
    else if (label === "Redo") redo(v);
    else if (label === "Indent") indentMore(v);
    else if (label === "Outdent") indentLess(v);
    else {
      const { from, to } = v.state.selection.main;
      const wrap =
        label.length === 2 && ["{}", "[]", "()", "''"].includes(label);
      const insert = wrap
        ? label[0] + v.state.sliceDoc(from, to) + label[1]
        : label;
      v.dispatch({
        changes: { from, to, insert },
        selection: { anchor: from + insert.length - (wrap ? 1 : 0) },
        scrollIntoView: true,
      });
    }
  }
  return (
    <div className={large ? "pad tall" : "pad"}>
      <div className="spread">
        <small>
          {isSql
            ? azure
              ? sqlPreview
                ? "SQL Server"
                : "Azure SQL"
              : "SQLite"
            : "C#"}{" "}
          · {value.length.toLocaleString()} chars
        </small>
        <button onClick={() => setLarge(!large)}>
          {large ? "Compact" : "Expand editor"}
        </button>
      </div>
      <div ref={box} />
      <div className="keys">
        {[
          "Undo",
          "Redo",
          "Indent",
          "Outdent",
          ...(isSql
            ? ["()", "''", "*", "=", "<>", ",", ";"]
            : ["{}", "()", "[]", ";", "=>", "="]),
        ].map((t) => (
          <button
            key={t}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => command(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {warning && (
        <p role="alert">
          The edit exceeded 16,000 characters. The last change was skipped.
        </p>
      )}
    </div>
  );
}
