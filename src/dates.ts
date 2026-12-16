/**
 * Calendar dates as `YYYY-MM-DD` strings: no time and no time zone, so a date never shifts by a day when
 * it crosses one. The Calendar and the date pickers take and return these. Helpers are pure and exported
 * for apps that build their own shortcuts.
 */

export type ISODate = string;
/** Both ends inclusive; `start` is never after `end`. */
export interface DateRange { start: ISODate; end: ISODate }

const pad = (n: number) => String(n).padStart(2, '0');

/** Parses `YYYY-MM-DD` to a UTC midnight Date; null when it isn't a real date. */
export function parseISODate(v: string | null | undefined): Date | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || toISODate(d) !== v ? null : d;
}

/** A UTC-midnight Date back to `YYYY-MM-DD`. */
export const toISODate = (d: Date): ISODate => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

/** Today in the browser's own time zone. */
export function todayISO(now = new Date()): ISODate {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(v: ISODate, n: number): ISODate {
  const d = parseISODate(v)!;
  d.setUTCDate(d.getUTCDate() + n);
  return toISODate(d);
}

/** Moves by whole months, keeping the day where the month has it (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(v: ISODate, n: number): ISODate {
  const d = parseISODate(v)!;
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  d.setUTCDate(Math.min(day, daysInMonth(d.getUTCFullYear(), d.getUTCMonth())));
  return toISODate(d);
}

export const daysInMonth = (year: number, month0: number) => new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
export const startOfMonth = (v: ISODate): ISODate => `${v.slice(0, 7)}-01`;
export const endOfMonth = (v: ISODate): ISODate => {
  const d = parseISODate(v)!;
  return `${v.slice(0, 7)}-${pad(daysInMonth(d.getUTCFullYear(), d.getUTCMonth()))}`;
};
/** 0 = Sunday … 6 = Saturday. */
export const weekday = (v: ISODate) => parseISODate(v)!.getUTCDay();
export function startOfWeek(v: ISODate, weekStartsOn: 0 | 1 = 1): ISODate {
  return addDays(v, -((weekday(v) - weekStartsOn + 7) % 7));
}
/** Whole days from a to b (negative when b is earlier). */
export const daysBetween = (a: ISODate, b: ISODate) => Math.round((parseISODate(b)!.getTime() - parseISODate(a)!.getTime()) / 86_400_000);
export const sameMonth = (a: ISODate, b: ISODate) => a.slice(0, 7) === b.slice(0, 7);
/** ISO strings compare correctly as text. */
export const clampDate = (v: ISODate, min?: ISODate, max?: ISODate): ISODate => (min && v < min ? min : max && v > max ? max : v);
export const inRange = (v: ISODate, r: DateRange | null) => !!r && v >= r.start && v <= r.end;
/** A range from two picks in either order. */
export const orderedRange = (a: ISODate, b: ISODate): DateRange => (a <= b ? { start: a, end: b } : { start: b, end: a });

/** The 6×7 days shown for a month (always six weeks, so two months side by side line up). */
export function monthGrid(month: ISODate, weekStartsOn: 0 | 1 = 1): ISODate[] {
  const first = startOfWeek(startOfMonth(month), weekStartsOn);
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

// ---- formatting (Intl, in the given locale; dates are formatted in UTC so they never shift) ----

const fmt = (locale: string | undefined, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' });

/** "16 Dec 2026"; the year is left out when it's this year and `short`. */
export function formatDate(v: ISODate, { locale, short, today = todayISO() }: { locale?: string; short?: boolean; today?: ISODate } = {}): string {
  const d = parseISODate(v);
  if (!d) return v;
  const year = !short || v.slice(0, 4) !== today.slice(0, 4);
  return fmt(locale, { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).format(d);
}

/** "1–7 Dec 2026", "28 Nov – 4 Dec 2026", "30 Dec 2025 – 2 Jan 2026". */
export function formatRange(r: DateRange, opts: { locale?: string; today?: ISODate } = {}): string {
  const d1 = parseISODate(r.start), d2 = parseISODate(r.end);
  if (!d1 || !d2) return `${r.start} – ${r.end}`;
  if (r.start === r.end) return formatDate(r.start, opts);
  const f = fmt(opts.locale, { day: 'numeric', month: 'short', year: 'numeric' }) as Intl.DateTimeFormat & { formatRange?: (a: Date, b: Date) => string };
  return f.formatRange ? f.formatRange(d1, d2) : `${formatDate(r.start, opts)} – ${formatDate(r.end, opts)}`;
}

export const monthTitle = (v: ISODate, locale?: string) => fmt(locale, { month: 'long', year: 'numeric' }).format(parseISODate(startOfMonth(v))!);
/** Short weekday names in display order ("Mo", "Tu", …). */
export function weekdayNames(locale?: string, weekStartsOn: 0 | 1 = 1): string[] {
  const f = fmt(locale, { weekday: 'short' });
  // 2023-01-01 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(Date.UTC(2023, 0, 1 + ((i + weekStartsOn) % 7)))));
}
export const longDate = (v: ISODate, locale?: string) => fmt(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parseISODate(v)!);

// ---- shortcuts ----

/** A shortcut in the list beside the calendar. `value` is computed when the list renders, from today. */
export interface DatePreset<V> { label: string; value: (today: ISODate) => V }

/** Common ranges ending today, then calendar periods. */
export const rangePresets: DatePreset<DateRange>[] = [
  { label: 'Today', value: (t) => ({ start: t, end: t }) },
  { label: 'Yesterday', value: (t) => ({ start: addDays(t, -1), end: addDays(t, -1) }) },
  { label: 'Last 7 days', value: (t) => ({ start: addDays(t, -6), end: t }) },
  { label: 'Last 30 days', value: (t) => ({ start: addDays(t, -29), end: t }) },
  { label: 'Last 90 days', value: (t) => ({ start: addDays(t, -89), end: t }) },
  { label: 'This month', value: (t) => ({ start: startOfMonth(t), end: endOfMonth(t) }) },
  { label: 'Last month', value: (t) => { const m = addMonths(startOfMonth(t), -1); return { start: m, end: endOfMonth(m) }; } },
  { label: 'This year', value: (t) => ({ start: `${t.slice(0, 4)}-01-01`, end: `${t.slice(0, 4)}-12-31` }) },
];

/** Single-date shortcuts that look ahead: deadlines, start dates. */
export const datePresets: DatePreset<ISODate>[] = [
  { label: 'Today', value: (t) => t },
  { label: 'Tomorrow', value: (t) => addDays(t, 1) },
  { label: 'Next Monday', value: (t) => addDays(startOfWeek(t, 1), 7) },
  { label: 'In 2 weeks', value: (t) => addDays(t, 14) },
  { label: 'In a month', value: (t) => addMonths(t, 1) },
  { label: 'End of month', value: (t) => endOfMonth(t) },
];
