import { useSyncExternalStore } from 'react';

/** A shortcut with a label, as ShortcutSheet lists it. */
export interface ListedShortcut { key: string; mod?: boolean; label: string; group?: string }

let listed: readonly ListedShortcut[] = [];
const listeners = new Set<() => void>();
const publish = (next: readonly ListedShortcut[]) => { listed = next; for (const l of listeners) l(); };
const none: readonly ListedShortcut[] = [];

/** Lists a shortcut while it works; returns what takes it off again. */
export function listShortcut(shortcut: ListedShortcut): () => void {
  publish([...listed, shortcut]);
  return () => publish(listed.filter((s) => s !== shortcut));
}

export const useListedShortcuts = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => listed, () => none);
