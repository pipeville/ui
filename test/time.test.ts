import { describe, expect, it } from 'vitest';
import { formatDuration, formatFileSize, formatRelativeTime, shiftRange } from '../src/index.js';

const now = new Date(2026, 11, 22, 12, 0, 0).getTime();
const ago = (ms: number, options = {}) => formatRelativeTime(now - ms, { now, locale: 'en-US', ...options });
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;

describe('formatRelativeTime', () => {
  it('goes from now to years, past and future', () => {
    expect(ago(5_000)).toBe('now');
    expect(ago(5_000, { justNow: 'just now' })).toBe('just now');
    expect(ago(12_000, { seconds: true })).toBe('12 sec. ago');
    expect(ago(3 * MIN)).toBe('3 min. ago');
    expect(ago(3 * MIN, { length: 'long' })).toBe('3 minutes ago');
    expect(ago(-2 * HOUR)).toBe('in 2 hr.');
    expect(ago(-DAY)).toBe('tomorrow');
    expect(ago(62 * DAY)).toBe('2 mo. ago');
    expect(ago(800 * DAY)).toBe('2 yr. ago');
  });

  it('counts calendar days, so yesterday is the day before', () => {
    // 47 hours ago from noon is the 20th, two days before by the calendar.
    expect(ago(47 * HOUR, { length: 'long' })).toBe('2 days ago');
    expect(ago(25 * HOUR)).toBe('yesterday');
  });

  it('writes the date from dateAfter on, with the year when it is another one', () => {
    expect(ago(6 * DAY, { dateAfter: 7 })).toBe('6 days ago');
    expect(ago(7 * DAY, { dateAfter: 7 })).toBe('Dec 15');
    expect(ago(400 * DAY, { dateAfter: 7 })).toBe('Nov 17, 2025');
  });

  it('speaks the language and refuses what is not a date', () => {
    expect(ago(3 * MIN, { locale: 'pl', length: 'long' })).toBe('3 minuty temu');
    expect(ago(DAY, { locale: 'pl' })).toBe('wczoraj');
    expect(formatRelativeTime('soon', { now })).toBe('');
  });
});

describe('formatDuration', () => {
  const d = (ms: number, options = {}) => formatDuration(ms, { locale: 'en-US', ...options });
  it('writes at most two units', () => {
    expect([0, 820, 4_200, 42_000, 125_000, 5_400_000, 3 * DAY + 4 * HOUR + 9 * MIN].map((x) => d(x))).toEqual(['0ms', '820ms', '4.2s', '42s', '2m 5s', '1h 30m', '3d 4h']);
  });
  it('rounds up into the next unit', () => {
    expect(d(HOUR - 100)).toBe('1h');
    expect(d(999.7)).toBe('1s');
    expect(d(DAY - 1000)).toBe('1d');
  });
  it('takes a sign, a longest unit and more or fewer units', () => {
    expect(d(-90_000)).toBe('-1m 30s');
    expect(d(30 * HOUR, { largest: 'hour' })).toBe('30h');
    expect(d(3_661_000, { units: 3 })).toBe('1h 1m 1s');
    expect(d(3_661_000, { units: 1 })).toBe('1h');
    expect(formatDuration(125_000, { locale: 'pl', length: 'short' })).toBe('2 min 5 sek.');
  });
});

describe('formatFileSize', () => {
  it('goes up to terabytes, in steps of 1000 or 1024', () => {
    expect(formatFileSize(2_500_000_000, 'en-US')).toBe('2.5 GB');
    expect(formatFileSize(3e12, 'en-US')).toBe('3 TB');
    expect(formatFileSize(1024 ** 2, 'en-US', { binary: true })).toBe('1 MB');
  });
});

describe('shiftRange', () => {
  it('moves whole months by months and the rest by its length', () => {
    expect(shiftRange({ start: '2026-01-01', end: '2026-01-31' }, 1)).toEqual({ start: '2026-02-01', end: '2026-02-28' });
    expect(shiftRange({ start: '2026-10-01', end: '2026-12-31' }, -1)).toEqual({ start: '2026-07-01', end: '2026-09-30' });
    expect(shiftRange({ start: '2026-12-15', end: '2026-12-21' }, 1)).toEqual({ start: '2026-12-22', end: '2026-12-28' });
  });
});
