import type { Metadata } from "next";
import { DrillDeck } from "@/components/learn/drills/DrillDeck";
import { ProgressPanel } from "@/components/learn/drills/ProgressPanel";
import { Container } from "@/components/ui/Container";
import { TOPICS } from "@/lib/learn/content";
import { deckFor } from "@/lib/learn/deck";

export const metadata: Metadata = {
  title: "Drills",
  description: "Recall members without an IDE, predict outputs, pick the right tool and spot anti-patterns, with spaced review.",
};

export default function DrillsPage() {
  const items = deckFor(TOPICS);
  return (
    <Container className="space-y-8 pt-8 sm:pt-12">
      <div>
        <p className="eyebrow">Code Katta · Drills</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Practise like it&apos;s a notepad interview</h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted">
          Due reviews come first, then drills you haven&apos;t tried. A miss comes back in ten minutes; a right answer comes back
          tomorrow, then after 3, 7, 14, 30 and 75 days.
        </p>
      </div>
      <ProgressPanel drillIds={items.map((i) => i.drill.id)} />
      <DrillDeck items={items} mode="due" />
    </Container>
  );
}
