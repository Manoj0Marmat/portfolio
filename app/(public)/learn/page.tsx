import Link from "next/link";
import { Continue } from "@/components/learn/Continue";
import { WarliPerson } from "@/components/learn/figures/Warli";
import { Container } from "@/components/ui/Container";
import { CATALOG, TRACKS } from "@/lib/learn/catalog";
import { TOPICS } from "@/lib/learn/content";
import type { Track } from "@/lib/learn/types";

const STEPS = [
  ["See it", "An everyday scene plays the operation: a temple chappal stand, an ST bus queue, kids lining up by height."],
  ["The rule", "Three to five things that always hold."],
  ["Who invented it", "The person, the year and the problem that pushed them to invent it, with sources. Indian parallels where they're documented."],
  ["Every member", "Each method, property and function, with the exact .NET signature, its cost and an example whose output is checked."],
  ["Interview lens", "The phrases in a problem that should make you think of this tool."],
  ["Performance", "Named anti-patterns, before and after."],
  ["Compare", "The sibling tools, and when each one wins."],
  ["Find it yourself", "How to check the behaviour without trusting the page."],
  ["Takeaway", "“Just use it like this”, and the three sentences you'd say to a CTO."],
  ["Practice", "Recall without an IDE, predict outputs, spot anti-patterns, spaced review."],
];

export default function LearnHome() {
  const drillIds = TOPICS.flatMap((t) => t.drills.map((d) => d.id));
  return (
    <Container className="pt-8 sm:pt-12">
      <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow">
            Code Katta · <span className="deva normal-case tracking-normal">कोड कट्टा</span>
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Every tool in the box, with the story behind it</h1>
          <p className="mt-4 max-w-2xl leading-7 text-muted">
            A <span className="deva">कट्टा</span> is the raised platform where friends sit and talk things through. This one
            explains every C# collection member and every T-SQL feature with an everyday Maharashtra scene, traces each back to
            the people who invented it, and checks every example against real .NET 10 and SQL Server 2025.
          </p>
        </div>
        <figure aria-hidden className="hidden justify-center text-foreground md:flex">
          <div className="flex items-end gap-3 border-b-4 border-[var(--k-line-strong)] px-4 pb-1">
            <WarliPerson height={62} pose="give" />
            <WarliPerson height={50} />
            <WarliPerson height={70} pose="point" />
            <WarliPerson height={44} />
          </div>
        </figure>
      </div>

      <div className="mt-8">
        <Continue drillIds={drillIds} />
      </div>

      <section aria-label="Tracks" className="mt-8 grid gap-4 sm:grid-cols-2">
        {(Object.keys(TRACKS) as Track[]).map((track) => {
          const t = TRACKS[track];
          const entries = CATALOG.filter((c) => c.track === track);
          const ready = entries.filter((e) => e.ready);
          return (
            <Link key={track} href={`/learn/${track}`} className="panel block p-5 transition-colors hover:border-accent">
              <p className="eyebrow">{t.label}</p>
              <p className="mt-2 text-2xl font-semibold">{t.title}</p>
              <p className="mt-2 leading-6 text-muted">{t.blurb}</p>
              <p className="mt-3 font-mono text-xs text-muted">
                Ready: {ready.map((r) => r.short).join(", ") || "none yet"} · {entries.length - ready.length} more coming
              </p>
            </Link>
          );
        })}
      </section>

      <section className="mt-14" aria-labelledby="how">
        <h2 id="how" className="text-2xl font-semibold tracking-tight">How every topic page teaches</h2>
        <ol className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-3">
              <span className="font-mono text-sm text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="font-semibold">{title}.</span> <span className="text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 grid gap-6 md:grid-cols-2" aria-label="About this section">
        <div>
          <h2 className="text-xl font-semibold">Checked, not assumed</h2>
          <p className="mt-2 leading-7 text-muted">
            The Dictionary animation is replayed on a real .NET 10 Dictionary in this site&apos;s test suite and compared field
            by field. Every C# output on these pages is printed by .NET&apos;s own compiler running in the tests, and every T-SQL
            result is recorded on SQL Server 2025. The member lists come from reflection, so a member can&apos;t be silently
            left out.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-semibold">About the figures</h2>
          <p className="mt-2 leading-7 text-muted">
            The people in the scenes are drawn in the style of Warli painting, the art of the Warli community of Palghar, Thane,
            Nashik and Dhule: two triangles joined at the waist, a round head and stick limbs.
          </p>
        </div>
      </section>
    </Container>
  );
}
