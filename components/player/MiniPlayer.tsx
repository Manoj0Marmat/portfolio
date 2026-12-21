"use client";

import { useState } from "react";
import type { PlaylistWithTracks } from "@/components/providers/PlayerProvider";
import { usePlayer } from "@/stores/playerStore";
import styles from "./MiniPlayer.module.css";

function Progress() {
  const seconds = usePlayer(s => s.currentTime);
  const duration = usePlayer(s => s.duration);
  const seek = usePlayer(s => s.seek);
  return <input aria-label="Seek" className="w-full accent-accent" type="range" min={0}
    max={duration || 1} value={Math.min(seconds, duration || 1)} step={0.1}
    onChange={e => seek(Number(e.target.value))} />;
}

export function MiniPlayer({ playlists }: { playlists: PlaylistWithTracks[] }) {
  const [open, setOpen] = useState(false);
  const playing = usePlayer(s => s.isPlaying);
  const track = usePlayer(s => s.tracks[s.index]);
  const problem = usePlayer(s => s.problem);
  const volume = usePlayer(s => s.volume);
  const favorite = usePlayer(s => !!track && s.favorites.includes(track.id));
  const { toggle, next, prev, setVolume, playQueue, toggleFavorite } = usePlayer.getState();
  if (!track) return null;
  const action = playing ? "Pause" : problem === "failed" ? "Retry" : "Play";

  return (
    <aside data-music-control aria-label="Background music" className={styles.dock} data-playing={playing}
      onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      {open && (
        <div className="mb-2 w-[min(18rem,90vw)] rounded-2xl border border-white/15 bg-neutral-950/95 p-4 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{track.title}</p>
              <p className="truncate text-xs text-muted">{track.artist}</p>
            </div>
            <button aria-label="Close music controls" onClick={() => setOpen(false)}>✕</button>
          </div>
          {problem === "failed" && <p role="alert" className="text-xs text-accent">Audio unavailable. Retry or select another track.</p>}
          <Progress />
          <div className="flex items-center justify-between py-2">
            <button aria-label="Previous track" onClick={prev}>⏮</button>
            <button className="rounded-full bg-foreground px-5 py-2 text-xs text-background" onClick={toggle}>{action}</button>
            <button aria-label="Next track" onClick={next}>⏭</button>
            <button aria-label="Favorite" aria-pressed={favorite} onClick={() => toggleFavorite(track.id)}>{favorite ? "♥" : "♡"}</button>
          </div>
          <label className="flex items-center gap-2 py-2 text-xs">
            Volume
            <input className="min-w-0 flex-1 accent-accent" type="range" min="0" max="100"
              value={Math.round(volume * 100)} onChange={e => setVolume(Number(e.target.value) / 100)} />
            {Math.round(volume * 100)}%
          </label>
          <select aria-label="Play a playlist" className="mt-2 w-full rounded-md bg-neutral-800 p-2 text-xs" value=""
            onChange={e => {
              const list = playlists.find(p => p.id === e.target.value);
              if (list) playQueue(list.tracks, 0, list.name, true);
            }}>
            <option value="">Choose playlist</option>
            {playlists.map(list => <option key={list.id} value={list.id}>{list.name}</option>)}
          </select>
        </div>
      )}
      <div className="flex w-fit items-center rounded-full border border-white/15 bg-neutral-950/95 shadow-lg">
        <button onClick={toggle} aria-label={action + " " + track.title} title={action + " " + track.title}
          className="flex min-h-12 items-center gap-1 pl-1">
          <svg aria-hidden viewBox="0 0 54 55" width="48" height="50">
            <path fill="#34353c" stroke="#9a9ba1" d="M11 50l2-12 14-7 14 7 2 12-9-1-7-4-7 4z"/>
            <path fill="#ff8647" d="M18 38l9 4 9-4-9 11z"/>
            <g className={styles.head}>
              <path fill="#252932" stroke="#ff8748" strokeWidth="3" d="M8 27V19Q9 5 27 5T46 19V27"/>
              <path fill="#474c57" d="M10 17l2-9 9 5 12 0 10-5 1 12-1 14-16 7-16-7z"/>
              <path fill="#080c10" d="M12 21l15-4 15 4-2 10-13 5-13-5z"/>
              <path stroke="#98fff1" strokeWidth="3" d="M17 24l7 3m6 0 7-3"/>
              <path stroke="#ff8748" strokeWidth="6" strokeLinecap="round" d="M7 21v10m40-10v10"/>
              <path stroke="#c8cbd0" fill="none" strokeWidth="2" d="M46 31q-2 7-12 6"/>
              <circle cx="33" cy="37" r="2" fill="white"/>
            </g>
          </svg>
          {playing ? <span className={styles.meter} aria-hidden><i/><i/><i/><i/></span>
            : <span className="text-xs text-accent">{problem === "failed" ? "Retry" : "▶ Play"}</span>}
        </button>
        <button aria-label="Music controls" aria-expanded={open} className="h-11 w-9 text-muted"
          onClick={() => setOpen(!open)}>{open ? "⌄" : "⋯"}</button>
      </div>
    </aside>
  );
}
