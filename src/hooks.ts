import { useEffect, useRef, useState } from 'react';

/**
 * A keyboard shortcut on the whole page. Plain keys ("n") are ignored while typing in a field and when a
 * modifier is held; `mod: true` wants ⌘ (Mac) or Ctrl and works everywhere.
 */
export function useHotkey(key: string, fn: (e: KeyboardEvent) => void, { mod = false, enabled = true }: { mod?: boolean; enabled?: boolean } = {}) {
  const cb = useRef(fn);
  useEffect(() => { cb.current = fn; });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (mod ? !(e.metaKey || e.ctrlKey) : e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== key.toLowerCase()) return;
      const t = e.target as HTMLElement;
      if (!mod && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      cb.current(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [key, mod, enabled]);
}

/** The current time, re-read every `ms`, so relative times ("12s ago") stay current. */
export function useNow(ms = 10_000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/** Open state for a popover; put `anchor` (a ref callback) on the element that holds the trigger and the popover. Outside clicks and Escape close it. */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const [el, anchor] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (el && !el.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, el]);
  return { open, setOpen, anchor };
}

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
/** The shortcut modifier's name on this platform: "⌘" or "Ctrl". */
export const modKey = () => (isMac() ? '⌘' : 'Ctrl');

/** Saves rows as a CSV file (quotes values with commas, quotes or line breaks). */
export function downloadCsv(filename: string, rows: (string | number | boolean | null | undefined)[][]) {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
