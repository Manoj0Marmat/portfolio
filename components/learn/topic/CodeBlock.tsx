import { highlight } from "@/lib/learn/highlight";

/** Highlighted on the server; ships as plain spans. */
export function CodeBlock({
  code,
  lang,
  label,
  className = "",
}: {
  code: string;
  lang: "cs" | "sql";
  label?: string;
  className?: string;
}) {
  const lines = highlight(code, lang);
  return (
    <pre className={`code ${className}`} data-lenis-prevent aria-label={label}>
      <code>
        {lines.map((line, i) => (
          <span key={i} className="line">
            {line.length === 0
              ? "​"
              : line.map((t, j) =>
                  t.cls ? (
                    <span key={j} className={t.cls}>
                      {t.text}
                    </span>
                  ) : (
                    t.text
                  ),
                )}
          </span>
        ))}
      </code>
    </pre>
  );
}
