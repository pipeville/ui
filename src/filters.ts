// Filter state for list pages: typed fields kept in the address bar (or anywhere else, through a store).
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { rangePresets, type DatePreset, type DateRange, type ISODate } from './dates.js';

/** How one filter field reads from and writes to the URL. Make them with `filter.*`. */
export interface FilterField<T> {
  readonly kind: 'text' | 'one' | 'many' | 'bool' | 'range';
  readonly initial: T;
  parse(raw: string[]): T;
  format(value: T): string[];
}

const isoRange = /^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/;

/** Field makers for `useFilters`. A field at its initial value is left out of the URL. */
export const filter = {
  /** Free text (a search box). */
  text: (initial = ''): FilterField<string> => ({ kind: 'text', initial, parse: (r) => r[0] ?? initial, format: (v) => (v === initial ? [] : [v]) }),
  /** One value or none (`null`), e.g. a status. Give `initial` for a value the page starts on. */
  one: <T extends string>(initial: T | null = null): FilterField<T | null> => ({
    kind: 'one', initial, parse: (r) => (r.length ? (r[0] === '' ? null : (r[0] as T)) : initial), format: (v) => (v === initial ? [] : [v ?? '']),
  }),
  /** Any number of values, e.g. apps or event types. */
  many: <T extends string>(initial: readonly T[] = []): FilterField<T[]> => ({
    kind: 'many', initial: [...initial], parse: (r) => (r.length ? (r.filter(Boolean) as T[]) : [...initial]), format: (v) => (sameList(v, initial) ? [] : v.length ? v : ['']),
  }),
  /** On or off, e.g. "Removed too". */
  bool: (initial = false): FilterField<boolean> => ({ kind: 'bool', initial, parse: (r) => (r.length ? r[0] === '1' : initial), format: (v) => (v === initial ? [] : [v ? '1' : '0']) }),
  /**
   * A date range: a preset id (`last-7-days`) that moves with today, `YYYY-MM-DD..YYYY-MM-DD`, or null for all
   * time. Read it with `resolveRange`.
   */
  range: (initial: string | null = null): FilterField<string | null> => ({
    kind: 'range', initial, parse: (r) => (r.length ? (r[0] === '' ? null : r[0]!) : initial), format: (v) => (v === initial ? [] : [v ?? '']),
  }),
};

function sameList(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

export type FilterSchema = Record<string, FilterField<unknown>>;
export type FilterValues<S extends FilterSchema> = { [K in keyof S]: S[K] extends FilterField<infer T> ? T : never };

/** Where filter state lives: a query string to read, a way to write one, and change notifications. */
export interface FilterStore {
  read(): string;
  write(search: string): void;
  subscribe(onChange: () => void): () => void;
}

const URL_EVENT = 'pv-filters-change';

/**
 * The address bar's query string. Writes replace the current history entry, so filtering doesn't fill the
 * back button. With a router that owns the URL (TanStack Router, React Router), give useFilters a store that
 * reads and writes through it instead.
 */
export const urlFilterStore: FilterStore = {
  read: () => (typeof location === 'undefined' ? '' : location.search),
  write(search) {
    const url = `${location.pathname}${search ? `?${search}` : ''}${location.hash}`;
    history.replaceState(history.state, '', url);
    window.dispatchEvent(new Event(URL_EVENT));
  },
  subscribe(cb) {
    window.addEventListener('popstate', cb);
    window.addEventListener(URL_EVENT, cb);
    return () => { window.removeEventListener('popstate', cb); window.removeEventListener(URL_EVENT, cb); };
  },
};

/** Filter state kept in memory only (a dialog's list, a widget that shouldn't touch the URL). */
export function memoryFilterStore(initial = ''): FilterStore {
  let search = initial;
  const subs = new Set<() => void>();
  return {
    read: () => search,
    write(s) { search = s; subs.forEach((f) => f()); },
    subscribe(cb) { subs.add(cb); return () => subs.delete(cb); },
  };
}

/** One applied filter value, for chips. A `many` field gives one entry per value. */
export interface ActiveFilter<K extends string = string> { key: K; value: string }

export interface Filters<S extends FilterSchema> {
  /** Current values, typed by the schema. */
  values: FilterValues<S>;
  /** Changes some fields; the others keep their values. */
  set(patch: Partial<FilterValues<S>>): void;
  /** Puts one field back to its initial value, or drops one value of a `many` field. */
  remove(key: keyof S & string, value?: string): void;
  /** Every field back to its initial value. */
  clear(): void;
  /** True when any field differs from its initial value. */
  isFiltered: boolean;
  /** Applied values, for ActiveFilters. Text fields are left out (the search box shows them). */
  active: ActiveFilter<keyof S & string>[];
  /** How many fields differ from their initial value (for the narrow-screen Filters button). */
  count: number;
  /** The filters as a query string (only this schema's fields, sorted), e.g. to save as a view. */
  query: string;
  /** Sets every field from a query string like `query` (fields it leaves out go back to initial). */
  load(query: string): void;
}

/**
 * Typed filter state for a list page, kept in the URL so a filtered view can be shared and survives a reload.
 *
 *   const f = useFilters({ q: filter.text(), status: filter.one<Status>(), app: filter.many(), since: filter.range('last-7-days') });
 *   f.values.status; f.set({ status: 'active' }); f.clear();
 *
 * `prefix` keeps two filter sets on one page apart (`prefix: 'ev'` writes `ev.status`).
 */
export function useFilters<S extends FilterSchema>(schema: S, options: { store?: FilterStore; prefix?: string } = {}): Filters<S> {
  const store = options.store ?? urlFilterStore;
  const prefix = options.prefix ? `${options.prefix}.` : '';
  const search = useSyncExternalStore(store.subscribe, store.read, () => '');

  const values = useMemo(() => {
    const params = new URLSearchParams(search);
    const out: Record<string, unknown> = {};
    for (const [k, field] of Object.entries(schema)) out[k] = field.parse(params.getAll(prefix + k));
    return out as FilterValues<S>;
    // The schema is a literal in the caller; its fields don't change between renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, prefix]);

  const write = useCallback((next: Record<string, unknown>) => {
    const params = new URLSearchParams(store.read());
    for (const [k, field] of Object.entries(schema)) {
      params.delete(prefix + k);
      for (const v of field.format(next[k])) params.append(prefix + k, v);
    }
    store.write(params.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, prefix]);

  return useMemo(() => {
    const isInitial = (k: string) => schema[k]!.format(values[k as keyof S]).length === 0;
    const keys = Object.keys(schema);
    const active: ActiveFilter[] = [];
    for (const k of keys) {
      if (isInitial(k)) continue;
      const v = values[k as keyof S] as unknown;
      if (schema[k]!.kind === 'text') continue; // the search box shows it
      if (Array.isArray(v)) v.forEach((x) => active.push({ key: k, value: String(x) }));
      else if (v === null) active.push({ key: k, value: '' });
      else active.push({ key: k, value: String(v) });
    }
    return {
      values,
      set: (patch) => write({ ...values, ...patch }),
      remove: (key, value) => {
        const cur = values[key] as unknown;
        if (value !== undefined && Array.isArray(cur)) write({ ...values, [key]: cur.filter((x) => x !== value) });
        else write({ ...values, [key]: schema[key]!.initial });
      },
      clear: () => write(Object.fromEntries(keys.map((k) => [k, schema[k]!.initial]))),
      isFiltered: keys.some((k) => !isInitial(k)),
      active: active as ActiveFilter<keyof S & string>[],
      count: keys.filter((k) => !isInitial(k)).length,
      query: (() => {
        const out = new URLSearchParams();
        for (const k of [...keys].sort()) for (const v of schema[k]!.format(values[k as keyof S])) out.append(k, v);
        return out.toString();
      })(),
      load: (query) => {
        const params = new URLSearchParams(query);
        write(Object.fromEntries(keys.map((k) => [k, schema[k]!.parse(params.getAll(k))])));
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, write]);
}

// ---- date range values ----

/** A date range shortcut with a stable id, so the URL keeps "last 7 days" rather than fixed dates. */
export interface RangePreset extends DatePreset<DateRange> { id: string }

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The Calendar's standard range shortcuts, with ids: today, yesterday, last-7-days, last-30-days… */
export const filterRangePresets: RangePreset[] = rangePresets.map((p) => ({ ...p, id: slug(p.label) }));

/** A range filter's value as dates: a preset id resolved against today, a written range, or null (all time). */
export function resolveRange(value: string | null, today: ISODate, presets: readonly RangePreset[] = filterRangePresets): DateRange | null {
  if (!value) return null;
  const p = presets.find((x) => x.id === value);
  if (p) return p.value(today);
  if (isoRange.test(value)) {
    const [start, end] = value.split('..') as [ISODate, ISODate];
    return { start, end };
  }
  return null;
}

/** A range as a filter value: the id of a preset that gives exactly these dates today, else `start..end`. */
export function rangeValue(range: DateRange, today: ISODate, presets: readonly RangePreset[] = filterRangePresets): string {
  const p = presets.find((x) => { const r = x.value(today); return r.start === range.start && r.end === range.end; });
  return p ? p.id : `${range.start}..${range.end}`;
}

// ---- saved views ----

export interface SavedView {
  id: string;
  name: string;
  /** The filters, as Filters.query. */
  query: string;
}

/** Where saved views live. The default keeps them in this browser (localStorage); give your API to share them. */
export interface ViewStore {
  read(): SavedView[];
  write(views: SavedView[]): void;
}

/** Saved views in localStorage under `pv-views:<key>` (blocked storage keeps them for this page only). */
export function localViewStore(key: string): ViewStore {
  let memory: SavedView[] = [];
  return {
    read: () => { try { return JSON.parse(localStorage.getItem(`pv-views:${key}`) ?? '[]') as SavedView[]; } catch { return memory; } },
    write: (views) => { memory = views; try { localStorage.setItem(`pv-views:${key}`, JSON.stringify(views)); } catch { /* storage blocked */ } },
  };
}

/**
 * Named sets of filters for a list page: save what's applied now, apply one, rename or delete it.
 * `current` is the saved view matching the filters exactly, if any.
 *
 *   const f = useFilters(schema);
 *   const views = useSavedViews(f, 'audit');   // or { store: myApiStore }
 *   <SavedViews views={views} />
 */
export function useSavedViews<S extends FilterSchema>(filters: Filters<S>, key: string | { store: ViewStore }) {
  const store = useMemo(() => (typeof key === 'string' ? localViewStore(key) : key.store), [key]);
  const [views, setViews] = useState<SavedView[]>(() => store.read());
  const save = (next: SavedView[]) => { setViews(next); store.write(next); };
  return {
    views,
    current: views.find((v) => v.query === filters.query) ?? null,
    isFiltered: filters.isFiltered,
    apply: (id: string) => { const v = views.find((x) => x.id === id); if (v) filters.load(v.query); },
    /** Saves the filters applied now under `name` (a view with the same name is replaced). */
    saveCurrent: (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const rest = views.filter((v) => v.name.toLowerCase() !== trimmed.toLowerCase());
      save([...rest, { id: `v${Date.now().toString(36)}`, name: trimmed, query: filters.query }]);
    },
    rename: (id: string, name: string) => save(views.map((v) => (v.id === id ? { ...v, name: name.trim() || v.name } : v))),
    remove: (id: string) => save(views.filter((v) => v.id !== id)),
    clear: () => filters.clear(),
  };
}
export type SavedViews = ReturnType<typeof useSavedViews>;
