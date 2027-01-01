import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { CATALOG, TRACKS } from "@/lib/learn/catalog";
import type { Track } from "@/lib/learn/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(TRACKS).map((track) => ({ track }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[track]">): Promise<Metadata> {
  const { track } = await params;
  const t = TRACKS[track as Track];
  return t ? { title: t.label, description: t.blurb } : {};
}

export default async function TrackPage({ params }: PageProps<"/learn/[track]">) {
  const { track } = await params;
  const t = TRACKS[track as Track];
  if (!t) notFound();
  const entries = CATALOG.filter((c) => c.track === track);
  const ready = entries.filter((e) => e.ready).length;

  return (
    <Container className="pt-8 sm:pt-12">
      <p className="eyebrow">Code Katta · {t.label}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">{t.title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">{t.blurb}</p>
      <p className="mt-2 font-mono text-xs text-muted">
        {ready} of {entries.length} topics ready · the rest are on the way
      </p>
      {t.groups.map((g) => {
        const list = entries.filter((e) => e.group === g);
        if (!list.length) return null;
        return (
          <section key={g} className="mt-10" aria-labelledby={`grp-${g}`}>
            <h2 id={`grp-${g}`} className="font-mono text-sm uppercase tracking-widest text-muted">
              {g}
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((e) =>
                e.ready ? (
                  <li key={e.slug}>
                    <Link
                      href={`/learn/${e.track}/${e.slug}`}
                      className="panel block h-full p-4 transition-colors hover:border-accent"
                    >
                      <span className="font-mono font-semibold">{e.short}</span>
                      <span className="mt-1 block text-sm leading-6 text-muted">{e.blurb}</span>
                      <span className="mt-2 block font-mono text-xs text-accent">Open →</span>
                    </Link>
                  </li>
                ) : (
                  <li key={e.slug} className="h-full rounded-2xl border border-dashed border-white/15 p-4 opacity-70">
                    <span className="font-mono font-semibold">{e.short}</span>
                    <span className="mt-1 block text-sm leading-6 text-muted">{e.blurb}</span>
                    <span className="mt-2 block font-mono text-xs text-muted">Coming</span>
                  </li>
                ),
              )}
            </ul>
          </section>
        );
      })}
    </Container>
  );
}
