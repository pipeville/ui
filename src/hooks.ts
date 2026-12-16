import { useCallback, useEffect, useRef, useState } from 'react';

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

export interface Action<A extends unknown[], R> {
  /** Runs the action. Resolves to its result, or to undefined when it threw (the error is in `error`). */
  run: (...args: A) => Promise<R | undefined>;
  /** True while a run is in flight: pass it to Button's `busy`. */
  busy: boolean;
  /** What the last run threw (null after a success or reset): pass it to ErrorAlert. */
  error: unknown;
  /** Clears the error, e.g. when the user edits the form again. */
  reset: () => void;
}

/**
 * Busy and error state for something the user starts: a submit, a save, a verify. Wraps an async
 * function so a view doesn't keep its own `busy` / `error` / try-catch:
 * `const save = useAction(api.save); <Button busy={save.busy} onClick={() => save.run(form)}>`.
 */
export function useAction<A extends unknown[], R>(fn: (...args: A) => Promise<R> | R): Action<A, R> {
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const run = useCallback(async (...args: A) => {
    setBusy(true);
    setError(null);
    try {
      return await fnRef.current(...args);
    } catch (e) {
      setError(e);
      return undefined;
    } finally {
      setBusy(false);
    }
  }, []);
  const reset = useCallback(() => setError(null), []);
  return { run, busy, error, reset };
}

/**
 * Client-side text filter for a list: keeps the items where any of `fields(item)` contains the query
 * (case-insensitive). `active` is true while there is a query, for "No matches" empty states.
 */
export function useSearch<T>(items: readonly T[], fields: (item: T) => (string | null | undefined)[], initial = '') {
  const [query, setQuery] = useState(initial);
  const term = query.trim().toLowerCase();
  const results = term ? items.filter((it) => fields(it).some((f) => f?.toLowerCase().includes(term))) : items.slice();
  return { query, setQuery, results, active: term.length > 0, term };
}
