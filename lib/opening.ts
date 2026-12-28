import type { Track } from "./db/schema";

export const opening: Track = {
  id: "4cc918d4-4408-4cdc-9402-e3a4ccdfc12b",
  title: "Hero’s Come Back!!",
  album: "Naruto Shippuden · Opening 1",
  artist: "nobodyknows+",
  audioUrl: "/opening-1.mp3",
  coverUrl: null,
  durationSec: null,
  license: "Owner-provided audio",
  licenseUrl: null,
  attribution: "nobodyknows+",
  published: true,
  sortOrder: 0,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

// The bundled recording remains available until its first admin edit.
// A hidden override must also suppress the bundled copy.
export function withOpening(rows: Track[]) {
  return (
    rows.some((row) => row.id === opening.id) ? [...rows] : [opening, ...rows]
  ).sort((a, b) => a.sortOrder - b.sortOrder);
}
