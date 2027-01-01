import { RUNTIME, signaturesFor } from "@/lib/learn/api";
import type { Member, Topic } from "@/lib/learn/types";
import type { SqlResult } from "@/lib/learn/verified";
import { Tier } from "./Bits";
import { CodeBlock } from "./CodeBlock";
import { PlayDemo } from "./PlayDemo";
import { ResultGrid } from "./ResultGrid";

export function MemberCard({ topic, m, result }: { topic: Topic; m: Member; result?: SqlResult }) {
  const sigs = signaturesFor(topic, m);
  const patterns = (m.patterns ?? []).map((id) => topic.perf.find((p) => p.id === id)!).filter(Boolean);
  return (
    <article id={m.id} className="panel min-w-0 scroll-mt-28 p-4 sm:p-5">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h4 className="min-w-0 font-mono text-base font-semibold [overflow-wrap:anywhere]">{m.name}</h4>
        <Tier tier={m.tier} />
        <span className="chip ml-auto font-mono text-xs">{m.cost}</span>
      </header>
      <p className="mt-2 leading-7">{m.does}</p>
      {sigs.length ? (
        <ul className="scroll-x mt-3 space-y-1 font-mono text-xs text-muted" data-lenis-prevent aria-label="Signatures">
          {sigs.map((s) => (
            <li key={s.sig} className={`whitespace-nowrap ${s.obsolete ? "line-through" : ""}`}>
              {s.sig}
            </li>
          ))}
        </ul>
      ) : null}
      {m.example ? (
        <div className="mt-3 space-y-2">
          <CodeBlock code={m.example.code} lang={m.example.lang} label={`${m.name} example`} />
          {m.example.output !== undefined ? (
            <div>
              <pre className="output" aria-label="Output">
                {m.example.output}
              </pre>
              <p className="mt-1 font-mono text-[0.68rem] text-muted">Printed by {RUNTIME} in this site&apos;s tests.</p>
            </div>
          ) : null}
          {result ? <ResultGrid result={result} /> : null}
        </div>
      ) : null}
      {m.gotcha ? (
        <p className="mt-3 text-sm leading-6">
          <strong className="text-accent">Watch out:</strong> {m.gotcha}
        </p>
      ) : null}
      <footer className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span>Since {m.since}</span>
        {patterns.map((p) => (
          <a key={p.id} href={`#${p.id}`} className="chip hover:border-accent hover:text-accent">
            {p.name}
          </a>
        ))}
        {m.demo ? (
          <span className="ml-auto">
            <PlayDemo demo={m.demo} label={m.name} />
          </span>
        ) : null}
      </footer>
    </article>
  );
}
