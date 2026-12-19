import { Howl } from "howler";
import { create } from "zustand";
import type { Track } from "@/lib/db/schema";

// The Howl instance + rAF loop live OUTSIDE React state — they're mutable and
// must not trigger re-renders. Only serializable playback state goes in the store.
let howl: Howl | null = null;
let raf: number | null = null;

type PlayerState = {
  tracks: Track[];
  index: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number; // 0..1
  favorites: string[];
  playlistName: string | null;
};

type PlayerActions = {
  init: (opts: { volume?: number; favorites?: string[] }) => void;
  playQueue: (
    tracks: Track[],
    startIndex: number,
    name: string | null,
    autoplay: boolean,
    volume?: number,
  ) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  setVolume: (v: number) => void;
  toggleFavorite: (id: string) => void;
};

function stopRaf() {
  if (raf) cancelAnimationFrame(raf);
  raf = null;
}

export const usePlayer = create<PlayerState & PlayerActions>((set, get) => {
  function startRaf() {
    stopRaf();
    const tick = () => {
      if (howl?.playing()) {
        set({ currentTime: (howl.seek() as number) || 0 });
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    };
    raf = requestAnimationFrame(tick);
  }

  function playIndex(autoplay: boolean) {
    const { tracks, index, volume } = get();
    const track = tracks[index];
    if (!track) return;
    howl?.unload();
    howl = new Howl({
      src: [track.audioUrl],
      html5: true, // stream large files; enables Range requests (R2)
      volume,
      onplay: () => {
        set({ isPlaying: true, duration: howl?.duration() ?? 0 });
        startRaf();
      },
      onpause: () => {
        set({ isPlaying: false });
        stopRaf();
      },
      onstop: () => set({ isPlaying: false }),
      onend: () => get().next(),
      onload: () => set({ duration: howl?.duration() ?? 0 }),
    });
    if (autoplay) howl.play();
  }

  return {
    tracks: [],
    index: 0,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.6,
    favorites: [],
    playlistName: null,

    init: ({ volume, favorites }) =>
      set((s) => ({
        volume: volume ?? s.volume,
        favorites: favorites ?? s.favorites,
      })),

    playQueue: (tracks, startIndex, name, autoplay, volume) => {
      if (volume != null) set({ volume });
      set({ tracks, index: startIndex, playlistName: name, currentTime: 0 });
      playIndex(autoplay);
    },

    toggle: () => {
      if (!howl) {
        playIndex(true);
        return;
      }
      if (howl.playing()) howl.pause();
      else howl.play();
    },

    next: () => {
      const { tracks, index } = get();
      if (tracks.length === 0) return;
      set({ index: (index + 1) % tracks.length, currentTime: 0 });
      playIndex(true);
    },

    prev: () => {
      const { tracks, index } = get();
      if (tracks.length === 0) return;
      set({ index: (index + tracks.length - 1) % tracks.length, currentTime: 0 });
      playIndex(true);
    },

    seek: (t) => {
      howl?.seek(t);
      set({ currentTime: t });
    },

    setVolume: (v) => {
      set({ volume: v });
      howl?.volume(v);
      try {
        localStorage.setItem("player:volume", String(v));
      } catch {}
    },

    toggleFavorite: (id) => {
      const { favorites } = get();
      const has = favorites.includes(id);
      const nextFav = has ? favorites.filter((f) => f !== id) : [...favorites, id];
      set({ favorites: nextFav });
      try {
        localStorage.setItem("player:favorites", JSON.stringify(nextFav));
      } catch {}
      // Cross-device sync (owner only; non-owners get 401 and we ignore it).
      fetch("/api/favorites", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ trackId: id, favorite: !has }),
      }).catch(() => {});
    },
  };
});
