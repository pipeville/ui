/**
 * How long ago, and how long it took, in the words of a locale. Pure; RelativeTime is built on formatRelativeTime.
 */
import { dateTimeFormat, numberFormat, relativeTimeFormat } from './internal/format.js';

/** A moment: a Date, an ISO string or milliseconds since 1970. */
export type TimeValue = Date | string | number;

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Milliseconds since 1970, or null when it isn't a real moment. */
export function toTime(at: TimeValue | null | undefined): number | null {
  if (at === null || at === undefined || at === '') return null;
  const t = at instanceof Date ? at.getTime() : typeof at === 'number' ? at : Date.parse(at);
  return Number.isFinite(t) ? t : null;
}

/** Calendar days from `a` to `b` in the browser's time zone. */
const calendarDays = (a: Date, b: Date) =>
  Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
/** Whole calendar months from `a` to `b`, toward zero. */
function calendarMonths(a: Date, b: Date): number {
  if (b < a) return -calendarMonths(b, a);
  return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0);
}

export interface RelativeTimeOptions {
  now?: number;
  locale?: string;
  /** short: "3 min ago". long: "3 minutes ago". narrow: the shortest the language has ("3m ago" in American English). */
  length?: 'long' | 'short' | 'narrow';
  /** Counts the seconds of the first minute ("12 sec ago") instead of saying `justNow`. */
  seconds?: boolean;
  /** Writes the date ("2 Dec") when it is this many days away or more. */
  dateAfter?: number;
  /** The words for the first minute. Default: the locale's "now". */
  justNow?: string;
}

/**
 * "3 min ago", "yesterday", "in 2 hr": a moment as seen from `now`, past or future. From a day on it counts calendar
 * days, so "yesterday" is always the day before. Text that isn't a date gives ''.
 */
export function formatRelativeTime(at: TimeValue, { now = Date.now(), locale, length = 'short', seconds, dateAfter, justNow }: RelativeTimeOptions = {}): string {
  const t = toTime(at);
  if (t === null) return '';
  const format = relativeTimeFormat(locale, { numeric: 'auto', style: length });
  const sign = t > now ? 1 : -1;
  const away = Math.abs(t - now);
  const count = (size: number) => sign * Math.floor(away / size);
  if (away < MINUTE) return seconds && away >= SECOND ? format.format(count(SECOND), 'second') : justNow ?? format.format(0, 'second');
  const then = new Date(t);
  const today = new Date(now);
  const days = calendarDays(today, then);
  if (dateAfter !== undefined && Math.abs(days) >= dateAfter) {
    return dateTimeFormat(locale, { day: 'numeric', month: 'short', ...(then.getFullYear() === today.getFullYear() ? {} : { year: 'numeric' }) }).format(then);
  }
  if (away < HOUR) return format.format(count(MINUTE), 'minute');
  if (away < DAY) return format.format(count(HOUR), 'hour');
  const months = calendarMonths(today, then);
  if (months === 0) return format.format(days, 'day');
  return Math.abs(months) < 12 ? format.format(months, 'month') : format.format(Math.trunc(months / 12), 'year');
}

const UNITS = [['day', DAY], ['hour', HOUR], ['minute', MINUTE], ['second', SECOND]] as const;

/**
 * A length of time from milliseconds: "820ms", "4.2s", "2m 5s", "1h 30m", "3d 4h", with the locale's own unit names.
 * Two units at most (`units`), the second left out when it is zero.
 */
export function formatDuration(ms: number, { locale, length = 'narrow', units = 2, largest = 'day' }: {
  locale?: string;
  /** narrow: "2m 5s". short: "2 min 5 sec". long: "2 minutes 5 seconds". */
  length?: 'long' | 'short' | 'narrow';
  /** How many units to write at most. */
  units?: 1 | 2 | 3;
  /** The biggest unit: 'hour' writes thirty hours as "30h", not "1d 6h". */
  largest?: 'day' | 'hour' | 'minute' | 'second';
} = {}): string {
  const write = (n: number, unit: string, digits = 0) => numberFormat(locale, { style: 'unit', unit, unitDisplay: length, maximumFractionDigits: digits }).format(n);
  const sign = ms < 0 ? '-' : '';
  const size = Math.abs(ms);
  if (Math.round(size) < SECOND) return sign && Math.round(size) ? sign + write(Math.round(size), 'millisecond') : write(Math.round(size), 'millisecond');
  if (size < 9950) return sign + write(size / SECOND, 'second', 1);
  const allowed = UNITS.slice(UNITS.findIndex(([u]) => u === largest));
  // Round to the smallest unit written, then look again: 59m 59.9s is one hour.
  let from = 0;
  let total = size;
  for (let i = 0; i < 2; i++) {
    from = allowed.findIndex(([, n]) => total >= n);
    if (from < 0) from = allowed.length - 1;
    const smallest = allowed[Math.min(from + units, allowed.length) - 1]![1];
    total = Math.round(size / smallest) * smallest;
  }
  const parts: string[] = [];
  for (const [unit, n] of allowed.slice(from, from + units)) {
    const count = Math.floor(total / n);
    total -= count * n;
    if (count) parts.push(write(count, unit));
  }
  return sign + parts.join(' ');
}
