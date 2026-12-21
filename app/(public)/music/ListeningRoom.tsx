"use client";

import type { Track } from "@/lib/db/schema";
import { usePlayer } from "@/stores/playerStore";

export function ListeningRoom({ tracks }: { tracks: Track[] }) {
  const playing = usePlayer(s => s.isPlaying);
  const active = usePlayer(s => s.tracks[s.index]?.id);
  const toggle = usePlayer(s => s.toggle);
  const playQueue = usePlayer(s => s.playQueue);

  if (!tracks.length) return <p className="text-muted">No published tracks yet.</p>;

  return (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Tracks</h2>
          {tracks.map((track, index) => (
            <button data-music-control key={track.id} className="flex w-full items-center justify-between gap-4 border-t border-white/10 py-4 text-left hover:text-accent"
              onClick={() => {
                if (active === track.id) toggle();
                else playQueue(tracks, index, "Tracks", true);
              }}>
              <span>{track.title}<span className="block text-sm text-muted">{track.artist}</span></span>
              {active === track.id && playing ? "Pause" : "Play"}
            </button>
          ))}
        </section>

  );
}
