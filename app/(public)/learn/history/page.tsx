import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { HISTORY } from "@/lib/learn/history";

export const metadata: Metadata = {
  title: "History",
  description: "Who invented the tools we use, from Pāṇini's rules and Pingala's metres to hashing, the relational model and SQL.",
};

export default function HistoryPage() {
  return (
    <Container className="pt-8 sm:pt-12">
      <p className="eyebrow">Code Katta · History</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Who made these tools, and why</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Every idea here started with someone stuck on a real problem. Entries marked with a saffron line are Indian ideas
        that run parallel to them. Ancient dates are approximate; each entry links its source.
      </p>
      <ol className="mt-10 space-y-8 border-l border-white/15 pl-6">
        {HISTORY.map((h) => (
          <li key={h.when + h.who} className={`relative ${h.india ? "before:bg-accent" : "before:bg-[var(--k-line-strong)]"} before:absolute before:-left-[1.9rem] before:top-1.5 before:h-3 before:w-3 before:rounded-full`}>
            <p className="font-mono text-sm text-accent">{h.when}</p>
            <h2 className="mt-1 text-lg font-semibold">{h.who}</h2>
            <p className="mt-1 max-w-2xl leading-7 text-muted">{h.what}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              {h.topics?.map((t) => (
                <Link key={t.slug} href={`/learn/${t.track}/${t.slug}`} className="chip hover:border-accent hover:text-accent">
                  {t.label} →
                </Link>
              ))}
              {h.sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-accent hover:underline">
                  {s.label} ↗
                </a>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Container>
  );
}
