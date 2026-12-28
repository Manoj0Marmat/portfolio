"use client";

import { useEffect, useEffectEvent, type ReactNode } from "react";
import { opening } from "@/lib/opening";
import { useRouter } from "next/navigation";
import { MiniPlayer } from "@/components/player/MiniPlayer";
import type { Track } from "@/lib/db/schema";
import { usePlayer } from "@/stores/playerStore";

export type PlaylistWithTracks = {
  id: string;
  name: string;
  category: string;
  tracks: Track[];
};

export function PlayerProvider({
  playlists,
  ambientTrackId,
  ambientPlaylistId,
  ambientVolume,
  enterGateEnabled,
  children,
}: {
  playlists: PlaylistWithTracks[];
  ambientTrackId?: string | null;
  ambientPlaylistId: string | null;
  ambientVolume: number;
  enterGateEnabled: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const library = playlists.find((p) => p.id === "library");
  const track = library?.tracks.find((t) => t.id === ambientTrackId);
  const chosen = playlists.find((p) => p.id === ambientPlaylistId);
  const queue = track ? [track] : ((chosen ?? playlists[0])?.tracks ?? []);
  const name = track?.title ?? (chosen ?? playlists[0])?.name ?? "";
  const autoplay =
    enterGateEnabled &&
    (ambientTrackId ? !!track : !ambientPlaylistId || !!chosen);

  // Recheck content when returning from the admin tab. Keep an unchanged queue playing.
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);

  // A browser may reject audible playback until a trusted user gesture.
  // Only retry a rejected start. A visitor's deliberate pause stays paused.
  useEffect(() => {
    if (!autoplay || ambientVolume <= 0) return;
    const retry = (event: MouseEvent | KeyboardEvent) => {
      if (!event.isTrusted || event.defaultPrevented) return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          "[data-music-control], input, textarea, select, [contenteditable]",
        )
      )
        return;
      if (
        "key" in event &&
        (event.repeat ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.key.length !== 1)
      )
        return;
      const state = usePlayer.getState();
      if (state.problem === "blocked" && !state.isPlaying && state.volume > 0) {
        state.toggle();
      }
    };
    window.addEventListener("click", retry);
    window.addEventListener("keydown", retry);
    return () => {
      window.removeEventListener("click", retry);
      window.removeEventListener("keydown", retry);
    };
  }, [autoplay, ambientVolume]);

  const signature = JSON.stringify([
    queue.map((t) => [t.id, t.audioUrl, t.updatedAt]),
    name,
    autoplay,
    ambientVolume,
  ]);
  const start = useEffectEvent(() => {
    if (!queue.length) return;
    const player = usePlayer.getState();
    try {
      const favorites = JSON.parse(
        localStorage.getItem("player:favorites") || "[]",
      );
      if (Array.isArray(favorites))
        player.init({
          favorites: favorites.map((id) =>
            id === "opening-1" ? opening.id : id,
          ),
        });
    } catch {}
    let volume = Math.max(0, Math.min(100, ambientVolume ?? 30)) / 100;
    try {
      const saved = localStorage.getItem("player:volume");
      if (saved !== null && Number(saved) >= 0 && Number(saved) <= 1)
        volume = Number(saved);
    } catch {}
    player.playQueue(
      queue,
      0,
      name,
      autoplay && ambientVolume > 0 && volume > 0,
      volume,
    );
  });
  useEffect(() => {
    start();
    return usePlayer.getState().dispose;
  }, [signature]);

  return (
    <>
      {children}
      {queue.length > 0 && <MiniPlayer playlists={playlists} />}
    </>
  );
}
