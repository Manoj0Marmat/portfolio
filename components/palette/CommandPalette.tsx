"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PlaylistWithTracks } from "@/components/providers/PlayerProvider";
import { LEARN_PUBLIC } from "@/lib/site";
import { usePlayer } from "@/stores/playerStore";

type Cmd = { id: string; label: string; hint?: string; run: () => void };

function isTyping(el: EventTarget | null): boolean {
  const t = el as HTMLElement | null;
  return (
    !!t &&
    (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)
  );
}

export function CommandPalette({ playlists }: { playlists: PlaylistWithTracks[] }) {
  const router = useRouter();
  const playQueue = usePlayer((s) => s.playQueue);
  const toggle = usePlayer((s) => s.toggle);

  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const cmds = useMemo<Cmd[]>(() => {
    const go = (href: string) => () => router.push(href);
    const nav: Cmd[] = [
      { id: "home", label: "Go: Home", run: go("/") },
      { id: "work", label: "Go: Work", run: go("/work") },
      { id: "blog", label: "Go: Blogs", run: go("/blog") },
      ...(LEARN_PUBLIC
        ? [{ id: "learn", label: "Go: Learn (Code Katta)", run: go("/learn") }]
        : []),
      { id: "photos", label: "Go: Photography", run: go("/photos") },
      { id: "music", label: "Go: Music", run: go("/music") },
      { id: "about", label: "Go: About", run: go("/about") },
      { id: "contact", label: "Go: Contact", run: go("/contact") },
      { id: "cv", label: "Go: Résumé (/cv)", hint: "formal", run: go("/cv") },
      { id: "toggle", label: "Music: Play / Pause", run: () => toggle() },
    ];
    const music: Cmd[] = playlists.map((p) => ({
      id: `pl-${p.id}`,
      label: `Play: ${p.name}`,
      hint: p.category,
      run: () => playQueue(p.tracks, 0, p.name, true),
    }));
    return [...nav, ...music];
  }, [router, toggle, playQueue, playlists]);

  const filtered = useMemo(
    () => cmds.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())),
    [cmds, q],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setQ("");
        setSel(0);
        setOpen((o) => !o);
      } else if (e.key === "/" && !isTyping(e.target) && !open) {
        e.preventDefault();
        setQ("");
        setSel(0);
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  function run(c: Cmd) {
    setOpen(false);
    c.run();
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-4 pt-[18vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: -8, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-background shadow-2xl"
          >
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSel(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSel((s) => Math.min(s + 1, filtered.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSel((s) => Math.max(s - 1, 0));
                } else if (e.key === "Enter" && filtered[sel]) {
                  e.preventDefault();
                  run(filtered[sel]);
                }
              }}
              placeholder="Type a command…  (⌘K)"
              className="w-full border-b border-white/10 bg-transparent px-4 py-3.5 text-sm outline-none"
            />
            <ul className="max-h-72 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-muted">No matches</li>
              ) : (
                filtered.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setSel(i)}
                      onClick={() => run(c)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                        i === sel ? "bg-white/8 text-foreground" : "text-muted"
                      }`}
                    >
                      {c.label}
                      {c.hint ? (
                        <span className="font-mono text-[0.65rem] text-accent">{c.hint}</span>
                      ) : null}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
