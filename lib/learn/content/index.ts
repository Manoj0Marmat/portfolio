// Registry of topics that have full pages. Import this only from server
// components and tests: it pulls in every topic's content.
import dictionary from "./csharp/dictionary.ts";
import joins from "./sql/joins.ts";
import type { Topic, Track } from "../types.ts";

export const TOPICS: Topic[] = [dictionary, joins];

export function getTopic(track: string, slug: string): Topic | undefined {
  return TOPICS.find((t) => t.track === track && t.slug === slug);
}

export function topicsFor(track: Track) {
  return TOPICS.filter((t) => t.track === track);
}
