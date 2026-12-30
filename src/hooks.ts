import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from './components/Toast.js';
import { registerAnchor } from './internal/popover-registry.js';
import { matching } from './internal/search.js';
import { listShortcut } from './internal/shortcuts.js';
import { useUI } from './ui-context.js';

/**
 * A keyboard shortcut on the whole page. Plain keys ("n") are ignored while typing in a field and when a
 * modifier is held; `mod: true` wants ⌘ (Mac) or Ctrl and works everywhere. With a `label` ShortcutSheet lists it, under `group`.
 */
export function useHotkey(key: string, fn: (e: KeyboardEvent) => void, { mod = false, enabled = true, label, group }: { mod?: boolean; enabled?: boolean; label?: string; group?: string } = {}) {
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
  useEffect(() => (enabled && label ? listShortcut({ key, mod, label, group }) : undefined), [key, mod, enabled, label, group]);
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

/**
 * Open state for a Popover. Put `anchor` (a ref callback) on the element that holds the trigger and the
 * Popover, usually a PopoverAnchor. The Popover closes itself through it on an outside click, Escape or focus
 * leaving; clicks anywhere inside the anchor (the trigger included) don't count as outside.
 */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const anchor = useCallback((el: HTMLElement | null) => {
    if (el) registerAnchor(el, () => setOpen(false));
  }, []);
  return { open, setOpen, anchor };
}

export { isMac, modKey } from './internal/platform.js';

type CsvValue = string | number | boolean | null | undefined;

/**
 * One CSV cell. Quotes values with commas, quotes or line breaks. Text starting with = + - @ (or a tab or
 * carriage return) gets a leading apostrophe, so a spreadsheet shows it instead of running it as a formula;
 * numbers are left alone, negative ones included.
 */
export function csvCell(v: CsvValue): string {
  let s = v === null || v === undefined ? '' : String(v);
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Rows as CSV text, one line per row. */
export const toCsv = (rows: CsvValue[][]) => rows.map((r) => r.map(csvCell).join(',')).join('\n');

/** Saves rows as a CSV file. Cells are escaped with `csvCell`. */
export function downloadCsv(filename: string, rows: CsvValue[][]) {
  downloadFile(filename, toCsv(rows), 'text/csv;charset=utf-8');
}

/** Saves text or a Blob the page already has as a file: a report as JSON, recovery codes. `type` is the media type of a text. */
export function downloadFile(filename: string, content: string | Blob, type = 'text/plain;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type }) : content);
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

export interface ActionFeedback<A extends unknown[], R> {
  /** A toast after it worked: text, or a function of the result and arguments (return '' for none). */
  success?: string | ((result: R, ...args: A) => string);
  /** A toast when it fails: true for the error message, text for your own, false for none (default false). */
  error?: boolean | string;
}

/**
 * Busy and error state for something the user starts: a submit, a save, a verify. Wraps an async
 * function so a view doesn't keep its own `busy` / `error` / try-catch:
 * `const save = useAction(api.save); <Button busy={save.busy} onClick={() => save.run(form)}>`.
 * `feedback` adds toasts so every save and delete answers the same way:
 * `useAction(api.remove, { success: 'Deleted', error: true })`. The error stays in `error` either way.
 */
export function useAction<A extends unknown[], R>(fn: (...args: A) => Promise<R> | R, feedback?: ActionFeedback<A, R>): Action<A, R> {
  const fnRef = useRef(fn);
  const fbRef = useRef(feedback);
  useEffect(() => { fnRef.current = fn; fbRef.current = feedback; });
  const toast = useToast();
  const { errorMessage } = useUI();
  const msgRef = useRef(errorMessage);
  useEffect(() => { msgRef.current = errorMessage; });
  // How many runs are in flight: a second one started before the first ends keeps `busy` on until both are done.
  const [running, setRunning] = useState(0);
  const [error, setError] = useState<unknown>(null);
  const run = useCallback(async (...args: A) => {
    setRunning((n) => n + 1);
    setError(null);
    try {
      const result = await fnRef.current(...args);
      const ok = fbRef.current?.success;
      const text = typeof ok === 'function' ? ok(result, ...args) : ok;
      if (text) toast(text, 'ok');
      return result;
    } catch (e) {
      setError(e);
      const err = fbRef.current?.error;
      if (err) toast(typeof err === 'string' ? err : msgRef.current(e), 'err');
      return undefined;
    } finally {
      setRunning((n) => n - 1);
    }
  }, [toast]);
  const reset = useCallback(() => setError(null), []);
  return { run, busy: running > 0, error, reset };
}

/**
 * Client-side text filter for a list: keeps the items whose `fields(item)` contain every word of the query, in any
 * order and without regard to case or accents ("lodz" finds "Łódź"). `active` is true while there is a query, for "No matches" empty states.
 */
export function useSearch<T>(items: readonly T[], fields: (item: T) => (string | null | undefined)[], initial = '') {
  const [query, setQuery] = useState(initial);
  const term = query.trim().toLowerCase();
  // The same array back while items and query are unchanged, so memoized children don't re-render.
  // `fields` is usually an inline arrow, so it is left out of the dependencies on purpose.
  const results = useMemo(
    () => matching(items, term, (it) => fields(it).filter(Boolean).join(' ')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, term],
  );
  return { query, setQuery, results, active: term.length > 0, term };
}
