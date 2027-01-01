"use client";

// Browser storage as an external store (useSyncExternalStore): the server
// renders "not loaded yet", the browser renders saved progress, and other
// tabs update through the storage event.
import { useSyncExternalStore } from "react";
import type { Quest } from "@/lib/practice";
import { load, RECENT_KEY, save, STORE_KEY } from "./progress";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORE_KEY || e.key === RECENT_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function rawItem(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Snapshots must keep their identity while the stored text is unchanged.
let questRaw: string | null | undefined;
let quest: Quest | null = null;
function questSnapshot() {
  const raw = rawItem(STORE_KEY);
  if (raw !== questRaw || !quest) {
    questRaw = raw;
    quest = load({ getItem: () => raw, setItem() {} });
  }
  return quest;
}

export type Recent = { track: string; slug: string; short: string };
let recentRaw: string | null | undefined;
let recent: Recent[] = [];
function recentSnapshot() {
  const raw = rawItem(RECENT_KEY);
  if (raw !== recentRaw) {
    recentRaw = raw;
    try {
      recent = raw ? JSON.parse(raw) : [];
    } catch {
      recent = [];
    }
  }
  return recent;
}

/** Saved drill progress, or null while rendering on the server. */
export function useQuest(): Quest | null {
  return useSyncExternalStore(subscribe, questSnapshot, () => null);
}

export function writeQuest(q: Quest) {
  save(typeof window === "undefined" ? undefined : window.localStorage, q);
  notify();
}

export function useRecent(): Recent[] | null {
  return useSyncExternalStore(subscribe, recentSnapshot, () => null);
}

export function rememberTopic(t: Recent) {
  try {
    const next = [t, ...recentSnapshot().filter((r) => !(r.track === t.track && r.slug === t.slug))].slice(0, 4);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    notify();
  } catch {
    // Storage unavailable: nothing to remember.
  }
}
