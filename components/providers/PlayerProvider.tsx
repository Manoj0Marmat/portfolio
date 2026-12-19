"use client";

import { useEffect, type ReactNode } from "react";
import { EnterGate } from "@/components/player/EnterGate";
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
  ambientPlaylistId,
  ambientVolume,
  enterGateEnabled,
  children,
}: {
  playlists: PlaylistWithTracks[];
  ambientPlaylistId: string | null;
  ambientVolume: number;
  enterGateEnabled: boolean;
  children: ReactNode;
}) {
  const init = usePlayer((s) => s.init);

  // Restore volume + favorites from this device.
  useEffect(() => {
    let volume: number | undefined;
    let favorites: string[] | undefined;
    try {
      const v = localStorage.getItem("player:volume");
      if (v) volume = Number(v);
      const f = localStorage.getItem("player:favorites");
      if (f) favorites = JSON.parse(f) as string[];
    } catch {}
    init({ volume, favorites });
  }, [init]);

  const hasMusic = playlists.length > 0;

  return (
    <>
      {children}
      {hasMusic ? (
        <>
          <div aria-hidden className="h-20" />
          <EnterGate
            playlists={playlists}
            ambientPlaylistId={ambientPlaylistId}
            ambientVolume={ambientVolume}
            enabled={enterGateEnabled}
          />
          <MiniPlayer playlists={playlists} />
        </>
      ) : null}
    </>
  );
}
