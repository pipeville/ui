/**
 * Whole months, quarters and years as strings: "2026-12", "2026-Q4", "2026". Like dates here they have no time zone,
 * and periods of one unit sort and compare as text. PeriodPicker takes and returns them.
 */
import { addMonths, endOfMonth, monthTitle, type DateRange, type ISODate } from './dates.js';

export type PeriodUnit = 'month' | 'quarter' | 'year';
/** "2026-12", "2026-Q4" or "2026". */
export type Period = string;

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

/** What kind of period it is; null when it isn't one. */
export function periodUnit(p: string | null | undefined): PeriodUnit | null {
  if (!p) return null;
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(p) ? 'month' : /^\d{4}-Q[1-4]$/.test(p) ? 'quarter' : /^\d{4}$/.test(p) ? 'year' : null;
}

/** The period a date falls in. */
export function periodOf(date: ISODate, unit: PeriodUnit): Period {
  return unit === 'month' ? date.slice(0, 7) : unit === 'quarter' ? `${date.slice(0, 4)}-Q${Math.ceil(Number(date.slice(5, 7)) / 3)}` : date.slice(0, 4);
}

/** Its first and last day. */
export function periodRange(p: Period): DateRange {
  const unit = periodUnit(p);
  if (!unit) throw new RangeError(`Not a period: ${p}`);
  const start = unit === 'month' ? `${p}-01` : unit === 'quarter' ? `${p.slice(0, 4)}-${pad(Number(p[6]) * 3 - 2)}-01` : `${p}-01-01`;
  return { start, end: endOfMonth(addMonths(start, unit === 'month' ? 0 : unit === 'quarter' ? 2 : 11)) };
}

/** The period `by` later (or earlier, when negative). */
export function shiftPeriod(p: Period, by: number): Period {
  const unit = periodUnit(p);
  if (unit === 'year') return pad(Number(p) + by, 4);
  return periodOf(addMonths(periodRange(p).start, unit === 'quarter' ? by * 3 : by), unit!);
}

/** "December 2026", "Q4 2026", "2026". The kit's components name quarters with the `quarterOfYear` message; pass `quarter` to do the same. */
export function formatPeriod(p: Period, { locale, quarter = (q, y) => `Q${q} ${y}` }: { locale?: string; quarter?: (quarter: number, year: number) => string } = {}): string {
  const unit = periodUnit(p);
  if (unit === 'month') return monthTitle(`${p}-01`, locale);
  if (unit === 'quarter') return quarter(Number(p[6]), Number(p.slice(0, 4)));
  return p;
}
