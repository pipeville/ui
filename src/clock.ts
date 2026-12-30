/**
 * Times of day as `HH:MM` strings on the 24-hour clock, and moments as ISO instants. TimeInput and DateTimeInput take
 * and return these.
 */
import { formatDateInput, parseDateInput, parseISODate, todayISO, type ISODate } from './dates.js';
import { dateTimeFormat } from './internal/format.js';

/** A time of day: "17:30". */
export type ISOTime = string;
/** A date and a time on somebody's wall, before a time zone says which moment that is. */
export interface WallTime { date: ISODate; time: ISOTime }

const pad = (n: number) => String(n).padStart(2, '0');
const DAY = 86_400_000;

/** Reads a typed time: 17:30, 17.30, 1730, 930, 9. Seconds are dropped. Null when it isn't a time. */
export function parseTimeInput(text: string): ISOTime | null {
  const t = text.trim();
  const [, h, m = '0'] = /^(\d{1,2})(?:[:.](\d{2})(?:[:.]\d{2}(?:\.\d+)?)?)?$/.exec(t) ?? /^(\d{1,2})(\d{2})$/.exec(t) ?? [];
  return h === undefined || Number(h) > 23 || Number(m) > 59 ? null : `${pad(Number(h))}:${m.padStart(2, '0')}`;
}

export const minutesOf = (time: ISOTime) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const timeOf = (minutes: number): ISOTime => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
/** The next whole step up (`by` 1) or down (-1), within the day: 17:20 goes to 17:30 in steps of 15. */
export function stepTime(time: ISOTime, by: 1 | -1, step: number): ISOTime {
  const at = minutesOf(time) / step;
  return timeOf(Math.min(Math.max((by > 0 ? Math.floor(at) + 1 : Math.ceil(at) - 1) * step, 0), Math.floor(1439 / step) * step));
}

/** What the clock on the wall shows at a moment, as if it were UTC. */
function wallMs(ms: number, timeZone: string | undefined): number {
  const parts: Partial<Record<string, number>> = {};
  const format = dateTimeFormat('en-US', { timeZone, hourCycle: 'h23', calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  for (const p of format.formatToParts(ms)) parts[p.type] = Number(p.value);
  return Date.UTC(parts.year!, parts.month! - 1, parts.day, parts.hour, parts.minute, parts.second);
}

/** The date and time in a zone (default: the browser's) at an instant; null when it isn't one. */
export function toWallTime(instant: string | null | undefined, timeZone?: string): WallTime | null {
  const ms = instant ? Date.parse(instant) : NaN;
  if (Number.isNaN(ms)) return null;
  const iso = new Date(wallMs(ms, timeZone)).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

/**
 * The instant of a date and time in a zone. When the clocks go back and the time comes twice, it is the first one; when
 * they go forward over it, it is that much later (02:30 becomes 03:30).
 */
export function fromWallTime({ date, time }: WallTime, timeZone?: string): string {
  const wall = parseISODate(date)!.getTime() + minutesOf(time) * 60_000;
  const offset = (ms: number) => wallMs(ms, timeZone) - ms;
  const [before, after] = [wall - offset(wall - DAY), wall - offset(wall + DAY)];
  return new Date([before, after].find((ms) => wallMs(ms, timeZone) === wall) ?? before).toISOString();
}

/**
 * Reads a typed date and time: "22.12.2026 17:30", "22.12 1730", "2026-12-22T17:30", a time alone for `day`, or an ISO
 * instant with its own zone. The date is read as in parseDateInput. Null when either part is missing.
 */
export function parseDateTimeInput(text: string, { locale, timeZone, referenceDate = todayISO(), day = referenceDate }: {
  locale?: string; timeZone?: string; referenceDate?: ISODate;
  /** The date of a time typed alone. */
  day?: ISODate;
} = {}): WallTime | null {
  const t = text.replace(/[\u200e\u200f]/g, '').trim();
  if (/^\d{4}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:?\d{2})$/i.test(t)) return toWallTime(t, timeZone);
  if (/^\d{1,2}:/.test(t)) { const time = parseTimeInput(t); return time ? { date: day, time } : null; }
  const [, front, gap, last] = /^(.*\d\.?)([\s,T]+)([\d:.]+)$/i.exec(t) ?? [];
  if (!front || !last) return null;
  // "22. 12. 2026" is a date with spaces in it, not one at 20:26: its last gap is like the others.
  if (!last.includes(':') && gap === /\d\.?([\s,]+)\d/.exec(front)?.[1] && parseDateInput(t, { locale, referenceDate })) return null;
  const date = parseDateInput(front.replace(/\.$/, ''), { locale, referenceDate });
  const time = parseTimeInput(last);
  return date && time ? { date, time } : null;
}

/** A date and time in digits, the way the locale writes the date: "22.12.2026 17:30". */
export const formatDateTimeInput = ({ date, time }: WallTime, locale?: string) => `${formatDateInput(date, locale)} ${time}`;
