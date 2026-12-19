"use client";

import { motion } from "framer-motion";
import type { PlaylistWithTracks } from "@/components/providers/PlayerProvider";
import { usePlayer } from "@/stores/playerStore";

function fmt(t: number): string {
  if (!Number.isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function MiniPlayer({ playlists }: { playlists: PlaylistWithTracks[] }) {
  const tracks = usePlayer((s) => s.tracks);
  const index = usePlayer((s) => s.index);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const currentTime = usePlayer((s) => s.currentTime);
  const duration = usePlayer((s) => s.duration);
  const volume = usePlayer((s) => s.volume);
  const favorites = usePlayer((s) => s.favorites);

  const toggle = usePlayer((s) => s.toggle);
  const next = usePlayer((s) => s.next);
  const prev = usePlayer((s) => s.prev);
  const seek = usePlayer((s) => s.seek);
  const setVolume = usePlayer((s) => s.setVolume);
  const toggleFavorite = usePlayer((s) => s.toggleFavorite);
  const playQueue = usePlayer((s) => s.playQueue);

  const track = tracks[index];
  const isFav = track ? favorites.includes(track.id) : false;

  return (
    <motion.div
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-2 sm:gap-4 sm:px-6">
        {/* track info */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {track?.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={track.coverUrl} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
          ) : (
            <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded bg-white/5 text-accent sm:flex">
              ♪
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{track?.title ?? "Pick a vibe"}</p>
            <p className="truncate text-xs text-muted">{track?.artist ?? "—"}</p>
          </div>
        </div>

        {/* controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={prev} aria-label="Previous" className="px-1.5 text-muted hover:text-foreground">
            ⏮
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background hover:opacity-90"
          >
            {isPlaying ? "❚❚" : "▶"}
          </button>
          <button type="button" onClick={next} aria-label="Next" className="px-1.5 text-muted hover:text-foreground">
            ⏭
          </button>
        </div>

        {/* progress — hidden on narrow screens */}
        <div className="hidden flex-1 items-center gap-2 md:flex">
          <span className="w-9 text-right font-mono text-[0.65rem] text-muted">{fmt(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={currentTime}
            onChange={(e) => seek(Number(e.target.value))}
            className="h-1 flex-1 cursor-pointer accent-accent"
            aria-label="Seek"
          />
          <span className="w-9 font-mono text-[0.65rem] text-muted">{fmt(duration)}</span>
        </div>

        {/* right: favorite, volume, mood */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => track && toggleFavorite(track.id)}
            aria-label="Favorite"
            disabled={!track}
            className={`text-lg transition-colors ${isFav ? "text-accent" : "text-muted hover:text-foreground"}`}
          >
            {isFav ? "♥" : "♡"}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="hidden h-1 w-16 cursor-pointer accent-accent lg:block"
            aria-label="Volume"
          />
          <select
            aria-label="Choose a vibe"
            value=""
            onChange={(e) => {
              const pl = playlists.find((p) => p.id === e.target.value);
              if (pl && pl.tracks.length > 0) playQueue(pl.tracks, 0, pl.name, true);
            }}
            className="max-w-[7rem] rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-xs outline-none focus:border-accent"
          >
            <option value="">{tracks.length ? "Switch…" : "Vibe…"}</option>
            {playlists.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.category})
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
}
