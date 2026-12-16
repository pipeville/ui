import { describe, expect, it } from 'vitest';
import {
  addDays, addMonths, datePresets, endOfMonth, formatDate, formatRange, monthGrid, orderedRange, parseISODate, rangePresets, startOfWeek, todayISO, weekdayNames,
} from '../src/dates';

describe('dates', () => {
  it('parses only real calendar dates', () => {
    expect(parseISODate('2026-02-28')?.toISOString()).toBe('2026-02-28T00:00:00.000Z');
    expect(parseISODate('2026-02-30')).toBeNull();
    expect(parseISODate('2026-2-3')).toBeNull();
    expect(parseISODate(null)).toBeNull();
  });

  it('adds days and months across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-12-15', -12)).toBe('2025-12-15');
    expect(endOfMonth('2026-02-10')).toBe('2026-02-28');
  });

  it('starts weeks on Monday or Sunday', () => {
    // 2026-12-16 is a Wednesday.
    expect(startOfWeek('2026-12-16', 1)).toBe('2026-12-14');
    expect(startOfWeek('2026-12-16', 0)).toBe('2026-12-13');
    expect(startOfWeek('2026-12-14', 1)).toBe('2026-12-14');
  });

  it('lays out six full weeks for every month', () => {
    const g = monthGrid('2026-12-01', 1);
    expect(g).toHaveLength(42);
    expect(g[0]).toBe('2026-11-30');
    expect(g).toContain('2026-12-31');
    expect(monthGrid('2026-02-01', 0)[0]).toBe('2026-02-01');
  });

  it('orders a range picked backwards', () => {
    expect(orderedRange('2026-12-10', '2026-12-02')).toEqual({ start: '2026-12-02', end: '2026-12-10' });
  });

  it('formats dates and ranges without shifting time zones', () => {
    expect(formatDate('2026-12-16', { locale: 'en-GB' })).toBe('16 Dec 2026');
    expect(formatDate('2026-12-16', { locale: 'en-GB', short: true, today: '2026-01-01' })).toBe('16 Dec');
    expect(formatRange({ start: '2026-12-01', end: '2026-12-07' }, { locale: 'en-GB' })).toMatch(/^1\s?–\s?7 Dec 2026$/);
    expect(formatRange({ start: '2026-12-05', end: '2026-12-05' }, { locale: 'en-GB' })).toBe('5 Dec 2026');
    expect(weekdayNames('en-GB', 1)[0]).toBe('Mon');
    expect(weekdayNames('en-GB', 0)[0]).toBe('Sun');
  });

  it('computes shortcuts from today', () => {
    const t = '2026-12-16';
    const r = Object.fromEntries(rangePresets.map((p) => [p.label, p.value(t)]));
    expect(r['Last 7 days']).toEqual({ start: '2026-12-10', end: t });
    expect(r['Last month']).toEqual({ start: '2026-11-01', end: '2026-11-30' });
    expect(r['This year']).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    const d = Object.fromEntries(datePresets.map((p) => [p.label, p.value(t)]));
    expect(d['Next Monday']).toBe('2026-12-21');
    expect(d['In a month']).toBe('2027-01-16');
    expect(todayISO(new Date(2026, 11, 16, 23, 30))).toBe('2026-12-16');
  });
});
