"use client";
import type { Track } from "@/lib/db/schema";
import { usePlayer } from "@/stores/playerStore";
import { Artwork } from "@/components/player/MiniPlayer";

export function ListeningRoom({ tracks }: { tracks: Track[] }) {
  const playing = usePlayer((s) => s.isPlaying);
  const active = usePlayer((s) => s.tracks[s.index]?.id);
  const toggle = usePlayer((s) => s.toggle);
  const playQueue = usePlayer((s) => s.playQueue);
  const problem = usePlayer((s) => s.problem);
  if (!tracks.length)
    return <p className="text-muted">No published tracks yet.</p>;
  return (
    <section className="mx-auto max-w-3xl space-y-4" data-music-control>
      <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
        {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
      </h2>
      {tracks.map((track, index) => {
        const current = track.id === active;
        const action =
          current && playing
            ? "Pause"
            : current && problem === "failed"
              ? "Retry"
              : "Play";
        return (
          <article
            key={track.id}
            className={
              "rounded-2xl border p-4 sm:p-6 " +
              (current
                ? "border-orange-300/35 bg-gradient-to-r from-orange-300/10 to-white/[.02]"
                : "border-white/10 bg-white/[.03]")
            }
          >
            <div className="flex items-center gap-3 sm:gap-5">
              <Artwork track={track} />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold break-words sm:text-xl">
                  {track.title}
                </h3>
                <p className="text-sm text-muted">{track.artist}</p>
              </div>
              <button
                aria-label={action + " " + track.title + " in library"}
                className="min-h-11 shrink-0 rounded-full bg-orange-300 px-4 font-semibold text-black hover:bg-orange-200"
                onClick={() =>
                  current
                    ? toggle()
                    : playQueue(tracks, index, "All tracks", true)
                }
              >
                {action}
              </button>
            </div>
            {(track.album || track.attribution) && (
              <p className="mt-4 border-t border-white/10 pt-3 text-sm text-muted">
                {[
                  track.album,
                  track.attribution !== track.artist ? track.attribution : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {track.licenseUrl && /^https?:\/\//i.test(track.licenseUrl) && (
              <a className="text-sm underline" href={track.licenseUrl}>
                {track.license}
              </a>
            )}
          </article>
        );
      })}
    </section>
  );
}
