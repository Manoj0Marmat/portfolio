"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { usePlayer } from "@/stores/playerStore";
import type { PlaylistWithTracks } from "@/components/providers/PlayerProvider";
import { SITE } from "@/lib/site";

/**
 * First-visit splash. The tap is the user gesture browsers require before audio
 * can start — so "Enter with music" can legally begin ambient playback at low
 * volume. Dismissed state is kept per-session so it won't nag on navigation.
 */
export function EnterGate({
  playlists,
  ambientPlaylistId,
  ambientVolume,
  enabled,
}: {
  playlists: PlaylistWithTracks[];
  ambientPlaylistId: string | null;
  ambientVolume: number;
  enabled: boolean;
}) {
  const [show, setShow] = useState(false);
  const playQueue = usePlayer((s) => s.playQueue);

  useEffect(() => {
    if (!enabled || !playlists.some(p => p.tracks.length)) return;
    const frame = requestAnimationFrame(() => {
      try {
        if (!sessionStorage.getItem("entered")) setShow(true);
      } catch {
        setShow(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [enabled, playlists]);

  const ambient =
    playlists.find((p) => p.id === ambientPlaylistId) ?? playlists[0];

  function enter(withMusic: boolean) {
    try {
      sessionStorage.setItem("entered", "1");
    } catch {}
    setShow(false);
    if (withMusic && ambient && ambient.tracks.length > 0) {
      playQueue(ambient.tracks, 0, ambient.name, true, ambientVolume / 100);
    }
  }

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background/95 px-6 backdrop-blur-sm"
        >
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">
            {SITE.name}
          </p>
          <h2 className="mt-4 max-w-md text-center text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome in.
          </h2>
          <p className="mt-3 max-w-sm text-center text-sm text-muted">
            This place sounds better with a little music. Your call.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => enter(true)}
              className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              ♪ Enter with music
            </button>
            <button
              type="button"
              onClick={() => enter(false)}
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium transition-colors hover:border-white/30"
            >
              Enter silently
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
