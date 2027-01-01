// Builds drill decks on the server, highlighting code here so the client
// receives plain tokens and never loads a highlighter.
import type { DeckItem } from "@/components/learn/drills/DrillDeck";
import { highlight } from "./highlight";
import type { Topic } from "./types";

export function deckFor(topics: Topic[]): DeckItem[] {
  return topics.flatMap((t) =>
    t.drills.map((d) => ({
      drill: d,
      topic: t.short,
      href: `/learn/${t.track}/${t.slug}`,
      code: "code" in d ? highlight(d.code, d.lang) : undefined,
    })),
  );
}
