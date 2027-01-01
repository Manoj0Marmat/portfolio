"use client";

import Link from "next/link";
import { dueIds, streak } from "@/lib/learn/progress";
import { useQuest, useRecent } from "@/lib/learn/store";

/** "Continue where you left off", read from this device only. */
export function Continue({ drillIds }: { drillIds: string[] }) {
  const quest = useQuest();
  const recent = useRecent();
  if (!quest || !recent) return null;
  const due = dueIds(quest, drillIds).filter((id) => quest.memory[id]).length;
  const days = streak(quest);
  if (!recent.length && !due && !days) return null;

  return (
    <section aria-label="Continue" className="panel flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
      {recent.length ? (
        <p className="text-sm">
          <span className="text-muted">Continue: </span>
          {recent.map((r, i) => (
            <span key={r.slug}>
              {i ? ", " : ""}
              <Link href={`/learn/${r.track}/${r.slug}`} className="font-mono text-accent hover:underline">
                {r.short}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
      <p className="text-sm">
        <Link href="/learn/drills" className="hover:text-accent">
          <strong className="font-mono text-accent">{due}</strong> drills due for review
        </Link>
      </p>
      {days ? (
        <p className="text-sm text-muted">
          Streak: <strong className="font-mono text-foreground">{days}</strong> day{days === 1 ? "" : "s"}
        </p>
      ) : null}
    </section>
  );
}
