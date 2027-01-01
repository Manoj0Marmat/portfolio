import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DrillDeck } from "@/components/learn/drills/DrillDeck";
import { SectionHeading, TermChips, Tier } from "@/components/learn/topic/Bits";
import { CodeBlock } from "@/components/learn/topic/CodeBlock";
import { MemberCard } from "@/components/learn/topic/MemberCard";
import { RecentTopic } from "@/components/learn/topic/RecentTopic";
import { STAGES } from "@/components/learn/stage";
import { Container } from "@/components/ui/Container";
import { TRACKS } from "@/lib/learn/catalog";
import { getTopic, TOPICS } from "@/lib/learn/content";
import { deckFor } from "@/lib/learn/deck";
import { verifiedFor } from "@/lib/learn/verified";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ track: t.track, topic: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[track]/[topic]">): Promise<Metadata> {
  const { track, topic } = await params;
  const t = getTopic(track, topic);
  return t ? { title: t.short, description: t.oneLiner } : {};
}

const SECTIONS = [
  ["scene", "Scene"],
  ["rule", "The rule"],
  ["story", "Story"],
  ["members", "Every member"],
  ["interview", "Interview lens"],
  ["performance", "Performance"],
  ["compare", "Compare"],
  ["find", "Find it yourself"],
  ["takeaway", "Takeaway"],
  ["practice", "Practice"],
] as const;

export default async function TopicPage({ params }: PageProps<"/learn/[track]/[topic]">) {
  const { track, topic: slug } = await params;
  const topic = getTopic(track, slug);
  if (!topic) notFound();
  const Stage = STAGES[topic.scene.id];
  const verified = verifiedFor(topic.slug);
  const lang = topic.track === "csharp" ? "cs" : "sql";
  const members = topic.groups.flatMap((g) => g.members);

  return (
    <article className="pb-10">
      <RecentTopic track={topic.track} slug={topic.slug} short={topic.short} />
      <Container className="pt-6 sm:pt-10">
        <Link href={`/learn/${topic.track}`} className="font-mono text-xs text-muted hover:text-accent">
          ← {TRACKS[topic.track].label}
        </Link>
        <h1 className="mt-3 font-mono text-3xl font-semibold tracking-tight break-words sm:text-5xl">{topic.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{topic.oneLiner}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <TermChips terms={topic.terms} />
          <Tier tier={topic.tier} />
        </div>
        <div className="scroll-x mt-6" data-lenis-prevent>
          <table className="min-w-max text-left text-sm">
            <caption className="sr-only">Cost of each operation</caption>
            <tbody>
              {topic.bigO.map((b) => (
                <tr key={b.op} className="border-b border-white/10 last:border-0">
                  <th scope="row" className="py-1.5 pr-4 font-normal text-muted">
                    {b.op}
                  </th>
                  <td className="py-1.5 pr-4 font-mono font-semibold text-accent">{b.cost}</td>
                  <td className="py-1.5 text-muted">{b.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <nav aria-label="On this page" className="scroll-x mt-6" data-lenis-prevent>
          <ul className="flex gap-2">
            {SECTIONS.map(([id, label]) => (
              <li key={id} className="shrink-0">
                <a href={`#${id}`} className="chip text-xs text-muted hover:border-accent hover:text-accent">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <Container className="mt-12 space-y-4">
        <SectionHeading id="scene" eyebrow="1 · See it" title={topic.scene.name} />
        <p className="prose-k">{topic.scene.intro}</p>
      </Container>
      {/* Wider than the reading column, so the scene and its code fit side by side. */}
      <div className="mx-auto mt-4 w-full max-w-6xl px-5 sm:px-8">{Stage ? <Stage /> : null}</div>

      <Container className="mt-16 space-y-4">
        <SectionHeading id="rule" eyebrow="2 · The rule" title="What always holds" />
        <ol className="max-w-3xl list-decimal space-y-2 pl-5 leading-7 marker:font-mono marker:text-accent">
          {topic.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </Container>

      <Container className="mt-16 space-y-5">
        <SectionHeading id="story" eyebrow="3 · Who invented it" title={topic.story.title} />
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">Who</dt>
            <dd>{topic.story.people}</dd>
          </div>
          <div>
            <dt className="text-muted">When</dt>
            <dd className="font-mono">{topic.story.year}</dd>
          </div>
          <div>
            <dt className="text-muted">Where</dt>
            <dd>{topic.story.place}</dd>
          </div>
        </dl>
        <div className="prose-k space-y-4">
          <p>
            <strong>The problem.</strong> {topic.story.problem}
          </p>
          <p>
            <strong>The idea.</strong> {topic.story.aha}
          </p>
          <p>
            <strong>{topic.track === "csharp" ? "In .NET today." : "In SQL Server today."}</strong> {topic.story.today}
          </p>
        </div>
        {topic.story.parallel ? (
          <aside className="panel max-w-3xl p-4 sm:p-5">
            <p className="eyebrow">Indian parallel</p>
            <h3 className="mt-1 font-semibold">{topic.story.parallel.title}</h3>
            <p className="mt-2 leading-7 text-muted">{topic.story.parallel.text}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {topic.story.parallel.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
        <div className="text-xs text-muted">
          <p className="mb-1 font-mono uppercase tracking-widest">Sources</p>
          <ul className="space-y-1">
            {topic.story.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="mt-16 space-y-6">
        <SectionHeading id="members" eyebrow={`4 · Every member (${members.length} cards)`} title="The whole toolbox" />
        <ul className="flex flex-wrap gap-2" aria-label="Jump to a member">
          {members.map((m) => (
            <li key={m.id}>
              <a href={`#${m.id}`} className="chip font-mono text-xs hover:border-accent hover:text-accent">
                {m.name}
              </a>
            </li>
          ))}
        </ul>
        {topic.groups.map((g) => (
          <section key={g.name} aria-labelledby={`g-${g.name}`} className="space-y-3">
            <h3 id={`g-${g.name}`} className="font-mono text-sm uppercase tracking-widest text-muted">
              {g.name}
            </h3>
            {g.intro ? <p className="prose-k text-sm">{g.intro}</p> : null}
            <div className="grid gap-4 lg:grid-cols-2">
              {g.members.map((m) => (
                <MemberCard key={m.id} topic={topic} m={m} result={verified?.examples[m.id]} />
              ))}
            </div>
          </section>
        ))}
      </Container>

      <Container className="mt-16 space-y-6">
        <SectionHeading id="interview" eyebrow="5 · Interview lens" title="When a problem says…" />
        <div className="grid gap-3 md:grid-cols-2">
          {topic.interview.signals.map((s) => (
            <div key={s.phrase} className="border-l-2 border-accent/60 pl-4">
              <p className="font-medium">{s.phrase}</p>
              <p className="mt-1">
                → <span className="font-mono text-accent">{s.think}</span>
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">
                {s.why}{" "}
                {s.member ? (
                  <a href={`#${s.member}`} className="text-accent hover:underline">
                    See the card
                  </a>
                ) : null}
              </p>
            </div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 font-mono text-sm uppercase tracking-widest text-muted">Classic problems</h3>
            <dl className="space-y-3">
              {topic.interview.problems.map((p) => (
                <div key={p.name}>
                  <dt className="font-semibold">{p.name}</dt>
                  <dd className="leading-6 text-muted">{p.idea}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="mb-2 font-mono text-sm uppercase tracking-widest text-muted">Follow-up questions</h3>
            <div className="space-y-2">
              {topic.interview.followUps.map((f) => (
                <details key={f.q} className="panel px-4 py-3">
                  <summary className="cursor-pointer font-medium">{f.q}</summary>
                  <p className="mt-2 leading-6 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Container>

      <Container className="mt-16 space-y-6">
        <SectionHeading id="performance" eyebrow="6 · Performance lens" title="Named anti-patterns" />
        {topic.perf.map((p) => (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-h`} className="scroll-mt-28 space-y-3">
            <h3 id={`${p.id}-h`} className="text-xl font-semibold">
              {p.name}
            </h3>
            <p className="text-sm text-muted">
              <strong className="text-foreground">Symptom:</strong> {p.symptom}
            </p>
            <div className="grid gap-3 lg:grid-cols-2">
              <div className="min-w-0">
                <p className="mb-1 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--k-bad)" }}>
                  Before
                </p>
                <CodeBlock code={p.bad} lang={lang} label={`${p.name}: before`} />
              </div>
              <div className="min-w-0">
                <p className="mb-1 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--k-good)" }}>
                  After
                </p>
                <CodeBlock code={p.good} lang={lang} label={`${p.name}: after`} />
              </div>
            </div>
            <p className="prose-k">{p.why}</p>
            {p.numbers ? <p className="font-mono text-sm text-accent">{p.numbers}</p> : null}
          </section>
        ))}
      </Container>

      <Container className="mt-16 space-y-4">
        <SectionHeading id="compare" eyebrow="7 · Compare" title={topic.compare.caption} />
        <div className="scroll-x rounded-xl border border-white/10" data-lenis-prevent>
          <table className="w-full min-w-max text-left text-sm">
            <thead>
              <tr className="text-muted">
                {topic.compare.columns.map((c) => (
                  <th key={c} scope="col" className="border-b border-white/10 px-3 py-2 font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topic.compare.rows.map((r) => (
                <tr key={r[0]} className="border-b border-white/5 last:border-0">
                  {r.map((v, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-3 py-2 font-mono text-xs font-medium">
                        {v}
                      </th>
                    ) : (
                      <td key={i} className="px-3 py-2 text-muted">
                        {v}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>

      <Container className="mt-16 space-y-5">
        <SectionHeading id="find" eyebrow="8 · Find it yourself" title="Check it without trusting this page" />
        {topic.findIt.map((f) => (
          <div key={f.title} className="max-w-3xl space-y-2">
            <h3 className="font-semibold">{f.title}</h3>
            <p className="leading-7 text-muted">{f.text}</p>
            {f.code && f.lang ? <CodeBlock code={f.code} lang={f.lang} label={f.title} /> : null}
            {f.output !== undefined ? <pre className="output">{f.output}</pre> : null}
            {f.link ? (
              <a href={f.link.url} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
                {f.link.label} ↗
              </a>
            ) : null}
          </div>
        ))}
      </Container>

      <Container className="mt-16 space-y-4">
        <SectionHeading id="takeaway" eyebrow="9 · Takeaway" title="Just use it like this" />
        <p className="prose-k text-lg">{topic.takeaway.justUse}</p>
        <div className="panel max-w-3xl p-4 sm:p-5">
          <p className="eyebrow">Explain it to a CTO in 3 sentences</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5 leading-7 marker:font-mono marker:text-accent">
            {topic.takeaway.cto.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </Container>

      <Container className="mt-16 space-y-4">
        <SectionHeading id="practice" eyebrow="10 · Practice" title="Without an IDE" />
        <p className="prose-k">
          Type from memory, predict outputs and spot the anti-pattern. Answers are scheduled for review on this device;{" "}
          <Link href="/learn/drills" className="text-accent hover:underline">
            all due drills
          </Link>{" "}
          collect on one page.
        </p>
        <DrillDeck items={deckFor([topic])} mode="topic" />
      </Container>
    </article>
  );
}
