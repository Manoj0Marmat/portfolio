"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import type { PlaylistWithTracks } from "@/components/providers/PlayerProvider";
import type { Track } from "@/lib/db/schema";
import { usePlayer } from "@/stores/playerStore";
import s from "./MiniPlayer.module.css";

const paths = {
  play: "M6 4L20 12L6 20Z",
  pause: "M6 5H10V19H6ZM14 5H18V19H14Z",
  next: "M5 5L15 12L5 19ZM19 5V19",
  prev: "M19 5L9 12L19 19ZM5 5V19",
  up: "M5 15L12 8L19 15",
  down: "M5 9L12 16L19 9",
  heart: "M12 21L3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z",
  sound: "M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
  mute: "M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10",
  collapse: "M5 12H19",
};
function Icon({
  name,
  fill = false,
}: {
  name: keyof typeof paths;
  fill?: boolean;
}) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      aria-hidden
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Artwork({ track }: { track: Track }) {
  return track.coverUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={s.art} alt="" src={track.coverUrl} />
  ) : (
    <span className={s.art} aria-hidden>
      <span className={s.record} />
    </span>
  );
}
function clock(t: number) {
  return Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
}
function Timeline({ expanded }: { expanded: boolean }) {
  const t = usePlayer((p) => p.currentTime),
    duration = usePlayer((p) => p.duration),
    seek = usePlayer((p) => p.seek);
  const max = Number.isFinite(duration) ? duration : 0;
  const current = Math.min(t, max);
  if (!expanded)
    return (
      <div className={s.progress}>
        <i style={{ width: (max ? (100 * current) / max : 0) + "%" }} />
      </div>
    );
  return (
    <div className={s.timeline}>
      <input
        type="range"
        min="0"
        max={max || 1}
        step=".1"
        value={current}
        disabled={!max}
        aria-label="Seek"
        aria-valuetext={clock(current)}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <span>{clock(current)}</span>
      <span>{max ? clock(max) : "–:––"}</span>
    </div>
  );
}
export function MiniPlayer({ playlists }: { playlists: PlaylistWithTracks[] }) {
  const [open, expand] = useState(false),
    [small, minimize] = useState(false);
  const previousVolume = useRef(0.35);
  const playing = usePlayer((p) => p.isPlaying),
    track = usePlayer((p) => p.tracks[p.index]),
    volume = usePlayer((p) => p.volume),
    problem = usePlayer((p) => p.problem);
  const favorite = usePlayer((p) => !!track && p.favorites.includes(track.id));
  const { next, prev, playQueue, toggle, setVolume, toggleFavorite } =
    usePlayer.getState();
  if (!track) return null;
  const action = playing ? "Pause" : problem === "failed" ? "Retry" : "Play";
  const library = playlists.find((list) => list.id === "library")?.tracks ?? [];
  const button = (
    <button
      className={s.play}
      aria-label={action + " " + track.title}
      onClick={toggle}
    >
      <Icon name={playing ? "pause" : "play"} fill />
    </button>
  );
  return (
    <aside
      className={s.dock}
      data-playing={playing}
      data-music-control
      aria-label="Music player"
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
      }}
    >
      {small ? (
        <button
          className={s.launch}
          aria-label="Show music player"
          onClick={() => minimize(false)}
        >
          <Artwork track={track} />
        </button>
      ) : open ? (
        <div className={s.panel} data-lenis-prevent="">
          <div className={s.row}>
            <span className={s.label}>
              {playing ? "Now playing" : "Music player"}
            </span>
            <Link href="/music" onClick={() => expand(false)}>
              Library ↗
            </Link>
            <button
              aria-label="Collapse music player"
              onClick={() => expand(false)}
            >
              <Icon name="down" />
            </button>
          </div>
          <div className={s.info}>
            <Artwork track={track} />
            <div className={s.meta}>
              <strong>{track.title}</strong>
              <span>{track.artist || track.album || "Music"}</span>
            </div>
            <button
              aria-label="Favorite"
              aria-pressed={favorite}
              onClick={() => toggleFavorite(track.id)}
            >
              <Icon name="heart" fill={favorite} />
            </button>
          </div>
          {problem === "failed" && (
            <p role="alert">
              Could not load this recording. Retry or choose another track.
            </p>
          )}
          <Timeline expanded />
          <div className={s.transport}>
            <button aria-label="Previous track" onClick={prev}>
              <Icon name="prev" fill />
            </button>
            {button}
            <button aria-label="Next track" onClick={next}>
              <Icon name="next" fill />
            </button>
          </div>
          <div className={s.row}>
            <button
              aria-label={volume ? "Mute" : "Unmute"}
              onClick={() => {
                if (volume) previousVolume.current = volume;
                setVolume(volume ? 0 : previousVolume.current);
              }}
            >
              <Icon name={volume ? "sound" : "mute"} />
            </button>
            <input
              aria-label="Volume"
              type="range"
              min="0"
              max="100"
              value={Math.round(volume * 100)}
              onChange={(e) => setVolume(+e.target.value / 100)}
            />
            <span>{Math.round(volume * 100)}%</span>
          </div>
          {playlists.length > 1 && (
            <select
              aria-label="Play a playlist"
              value=""
              onChange={(e) => {
                const list = playlists.find((l) => l.id === e.target.value);
                if (list) playQueue(list.tracks, 0, list.name, true);
              }}
            >
              <option value="">Choose playlist</option>
              {playlists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          )}
          {library.length > 1 && (
            <div className={s.list}>
              {library.map((item, i) => (
                <button
                  key={item.id}
                  aria-current={item.id === track.id}
                  onClick={() => playQueue(library, i, "All tracks", true)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <strong>{item.title}</strong>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className={s.bar}>
          <button
            className={s.info}
            aria-label="Expand music player"
            aria-expanded={false}
            onClick={() => expand(true)}
          >
            <Artwork track={track} />
            <span className={s.meta}>
              <strong>{track.title}</strong>
              <span>
                {problem === "failed"
                  ? "Audio unavailable"
                  : track.artist || "Music"}
              </span>
            </span>
          </button>
          {button}
          {library.length > 1 && (
            <button
              aria-label="Next song"
              onClick={() =>
                playQueue(
                  library,
                  (library.findIndex((t) => t.id === track.id) + 1) %
                    library.length,
                  "All tracks",
                  true,
                )
              }
            >
              <Icon name="next" fill />
            </button>
          )}
          <button aria-label="Music controls" onClick={() => expand(true)}>
            <Icon name="up" />
          </button>
          <button
            aria-label="Minimize music player"
            onClick={() => minimize(true)}
          >
            <Icon name="collapse" />
          </button>
          <Timeline expanded={false} />
        </div>
      )}
    </aside>
  );
}
