import { describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import { formatDateTimeInput, fromWallTime, parseDateTimeInput, parseTimeInput, stepTime, toWallTime } from '../src/clock.js';
// @ts-expect-error -- plain build scripts, no types
import { AUTH_FILES, authCss } from '../scripts/auth-css.mjs';
// @ts-expect-error -- plain build scripts, no types
import { cssFiles } from '../scripts/css-files.mjs';

const zone = 'Europe/Warsaw';

describe('times', () => {
  it.each([
    ['17:30', '17:30'], ['17.30', '17:30'], ['1730', '17:30'], ['930', '09:30'], ['9', '09:00'], ['17', '17:00'], [' 7:05 ', '07:05'], ['17:30:59', '17:30'], ['0:00', '00:00'],
    ['24:00', null], ['17:60', null], ['90', null], ['1790', null], ['17:3', null], ['x', null], ['', null], ['12345', null],
  ])('%s reads as %s', (text, time) => expect(parseTimeInput(text)).toBe(time));

  it('steps to whole steps, within the day', () => {
    expect(stepTime('17:20', 1, 15)).toBe('17:30');
    expect(stepTime('17:20', -1, 15)).toBe('17:15');
    expect(stepTime('17:30', 1, 15)).toBe('17:45');
    expect(stepTime('23:50', 1, 15)).toBe('23:45');
    expect(stepTime('00:00', -1, 15)).toBe('00:00');
  });
});

describe('date and time', () => {
  const read = (text: string, locale = 'pl') => parseDateTimeInput(text, { locale, timeZone: zone, referenceDate: '2026-12-22', day: '2026-06-01' });
  it.each([
    ['22.12.2026 17:30', '2026-12-22 17:30'], ['22.12.2026, 17.30', '2026-12-22 17:30'], ['22.12.2026 1730', '2026-12-22 17:30'], ['22.12 9', '2026-12-22 09:00'], ['22.12 1730', '2026-12-22 17:30'],
    ['22.12 17', '2026-12-22 17:00'], ['2026-12-22T17:30', '2026-12-22 17:30'], ['22. 12. 2026 17:30', '2026-12-22 17:30'], ['17:30', '2026-06-01 17:30'],
    ['2026-12-22T16:30:00Z', '2026-12-22 17:30'], ['2026-12-22T17:30:00+01:00', '2026-12-22 17:30'],
    ['22.12.2026', null], ['22. 12. 2026', null], ['22 12 2026', null], ['22.12.2026 25:00', null], ['31.02.2026 10:00', null], ['abc', null], ['', null],
  ])('%s reads as %s', (text, out) => {
    const wall = read(text);
    expect(wall && `${wall.date} ${wall.time}`).toBe(out);
  });
  it('reads back what it writes in any locale', () => {
    for (const locale of ['pl', 'en-US', 'en-GB', 'cs', 'de', 'sv', 'ja', 'ko', 'hu']) {
      const wall = { date: '2026-02-03', time: '20:26' };
      expect(read(formatDateTimeInput(wall, locale), locale), locale).toEqual(wall);
    }
  });
});

describe('time zones', () => {
  it('goes to an instant and back', () => {
    expect(fromWallTime({ date: '2026-12-22', time: '17:30' }, zone)).toBe('2026-12-22T16:30:00.000Z');
    expect(fromWallTime({ date: '2026-07-01', time: '00:30' }, zone)).toBe('2026-06-30T22:30:00.000Z');
    expect(toWallTime('2026-06-30T22:30:00Z', zone)).toEqual({ date: '2026-07-01', time: '00:30' });
    expect(fromWallTime({ date: '2026-12-22', time: '17:30' }, 'Pacific/Auckland')).toBe('2026-12-22T04:30:00.000Z');
    expect(toWallTime('soon', zone)).toBeNull();
    expect(toWallTime(null)).toBeNull();
  });
  it('takes the first of a time that comes twice, and moves on one that is skipped', () => {
    expect(fromWallTime({ date: '2026-10-25', time: '02:30' }, zone)).toBe('2026-10-25T00:30:00.000Z');
    expect(toWallTime(fromWallTime({ date: '2026-03-29', time: '02:30' }, zone), zone)).toEqual({ date: '2026-03-29', time: '03:30' });
    expect(toWallTime(fromWallTime({ date: '2026-03-08', time: '02:30' }, 'America/New_York'), 'America/New_York')).toEqual({ date: '2026-03-08', time: '03:30' });
    expect(fromWallTime({ date: '2026-03-29', time: '03:00' }, zone)).toBe('2026-03-29T01:00:00.000Z');
  });
});

describe('auth-css', () => {
  const styles = fileURLToPath(new URL('../src/styles', import.meta.url));
  const css = authCss(styles) as string;
  it('has the files in the cascade order of styles.css', () => {
    const all = cssFiles(styles) as string[];
    expect(AUTH_FILES).toEqual(all.filter((f) => (AUTH_FILES as string[]).includes(f)));
  });
  it('has the classes a sign-in page uses, and can stand in a <style> element', () => {
    for (const c of ['pv-auth', 'pv-auth-card', 'pv-auth-head', 'pv-auth-title', 'pv-auth-sub', 'pv-auth-foot', 'pv-field', 'pv-field-row', 'pv-lbl', 'pv-in', 'pv-hint', 'pv-field-error', 'pv-check', 'pv-code-in', 'pv-btn', 'pv-btn2', 'pv-btn-block', 'pv-alert', 'pv-alert-error', 'pv-alert-ok', 'pv-or']) {
      expect(css, c).toMatch(new RegExp(`\\.${c}(?![\\w-])`));
    }
    expect(css).not.toMatch(/<\/|@import|url\(/);
    expect(css.split('{').length).toBe(css.split('}').length);
  });
  it('declares every token it reads without a fallback', () => {
    const declared = new Set([...css.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
    expect([...new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))].filter((t) => !declared.has(t))).toEqual([]);
  });
});
