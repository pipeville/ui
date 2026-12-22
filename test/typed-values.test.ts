import { describe, expect, it } from 'vitest';
import { dateInputPattern, formatDateInput, parseDateInput } from '../src/dates.js';
import { foldText, matchesWords } from '../src/internal/search.js';
import { en, mergeMessages } from '../src/messages.js';
import { pl } from '../src/locales.js';
import { parseNumber } from '../src/numbers.js';
import { formatPeriod, periodOf, periodRange, periodUnit, shiftPeriod } from '../src/periods.js';
import { formatFileSize } from '../src/components/files.js';

const nbsp = '\u00a0';

describe('parseDateInput', () => {
  const at = { referenceDate: '2026-11-05' };
  it.each([
    ['22.12.2026', '2026-12-22'], ['22.12', '2026-12-22'], ['2212', '2026-12-22'], ['22-12-26', '2026-12-22'], ['2026-12-22', '2026-12-22'],
    ['221226', '2026-12-22'], ['22122026', '2026-12-22'], ['20261222', '2026-12-22'], [' 2 / 1 / 2026 ', '2026-01-02'], ['1.2.', '2026-02-01'],
    ['2026-12-22T10:30:00Z', '2026-12-22'], ['03/04', '2026-04-03'], ['29.02.2024', '2024-02-29'], ['1.1.99', '1999-01-01'],
  ])('reads %s in Polish', (text, date) => {
    expect(parseDateInput(text, { locale: 'pl', ...at })).toBe(date);
  });
  it.each(['', 'abc', '31.02.2026', '29.02', '12/22/2026', '22', '1.2.3.4', '22.12.2026x', '13132026', '1.1.126'])('refuses %s in Polish', (text) => {
    expect(parseDateInput(text, { locale: 'pl', ...at })).toBeNull();
  });
  it('reads day and month in the order of the locale, and only that', () => {
    expect(parseDateInput('03/04/2026', { locale: 'en-US' })).toBe('2026-03-04');
    expect(parseDateInput('03/04/2026', { locale: 'en-GB' })).toBe('2026-04-03');
    expect(parseDateInput('22/12/2026', { locale: 'en-US' })).toBeNull();
    expect(parseDateInput('26-12-22', { locale: 'sv' })).toBe('2026-12-22');
    expect(parseDateInput('03.04.2026', { locale: 'sv' })).toBeNull();
    expect(parseDateInput('22.12.2026', { locale: 'sv' })).toBe('2026-12-22');
    expect(parseDateInput('2026-12-22', { locale: 'en-US' })).toBe('2026-12-22');
  });
  it('reads back what it writes, in every order', () => {
    for (const locale of ['pl', 'en-US', 'en-GB', 'sv', 'de', 'ja', 'hu', 'ko', 'ar-EG', 'fa']) expect(parseDateInput(formatDateInput('2026-12-05', locale), { locale }), locale).toBe('2026-12-05');
  });
  it('shows the pattern', () => {
    expect(dateInputPattern('pl', { year: 'RRRR' })).toBe('DD.MM.RRRR');
    expect(dateInputPattern('en-US')).toBe('MM/DD/YYYY');
  });
});

describe('parseNumber', () => {
  const read = (text: string, locale: string, decimals = 2) => {
    const r = parseNumber(text, { locale, decimals });
    return 'value' in r ? r.value : r.problem;
  };
  it.each([
    ['1 234,50 zł', 1234.5], [`1${nbsp}234,50${nbsp}zł`, 1234.5], ['1234,5', 1234.5], ['1234.50', 1234.5], ['1.234,50', 1234.5], ['1,234.50', 1234.5], ['-12', -12],
    ['−12,00', -12], ['(12,50)', -12.5], ['12,50 PLN', 12.5], ['EUR 7', 7], ['€7,10', 7.1], ['-5 zł', -5], ['0,5', 0.5], [',5', 0.5], ['0.123,00', 'format'], ['1 000 000', 1000000], ['1.000.000', 1000000],
  ])('reads %s in Polish', (text, value) => { expect(read(text, 'pl')).toBe(value); });
  it.each([
    ['1,234', 'decimals'], ['1.234', 'format'], ['12 34', 'format'], ['1 2345', 'format'], ['1,2,3', 'format'], ['abc', 'format'], ['12abc', 'format'], ['zł', 'format'], ['1e5', 'format'], ['1-2', 'format'],
    ['1,500', 'decimals'], ['--5', 'format'], ['1,,5', 'format'], ['1.23.456', 'format'],
  ])('refuses %s in Polish', (text, problem) => { expect(read(text, 'pl')).toBe(problem); });
  it('reads the comma as thousands in English and never as the other thing', () => {
    expect(read('1,234', 'en-US')).toBe(1234);
    expect(read('$1,234.50', 'en-US')).toBe(1234.5);
    expect(read('-$5', 'en-US')).toBe(-5);
    expect(read('12,34', 'en-US')).toBe(12.34);
    expect(read('1.234', 'en-US')).toBe('decimals');
    expect(read('1.234', 'en-US', 3)).toBe(1.234);
    expect(read('1,234', 'pl', 3)).toBe(1.234);
    expect(read('12,34,567', 'en-IN')).toBe(1234567);
    expect(read('12,34,567', 'en-US')).toBe('format');
    expect(read("1'234.50", 'de-CH')).toBe(1234.5);
  });
  it('takes whole numbers written with .00', () => {
    expect(read('12,00', 'pl', 0)).toBe(12);
    expect(read('12,000', 'pl', 0)).toBe('decimals');
    expect(read('12,5', 'pl', 0)).toBe('decimals');
  });
  it('ignores the affixes of the field', () => {
    expect(parseNumber('12 szt.', { locale: 'pl', decimals: 0, affixes: ['szt.'] })).toEqual({ value: 12 });
    expect(parseNumber('23%', { locale: 'pl', decimals: 0 })).toEqual({ value: 23 });
  });
});

describe('periods', () => {
  it('knows, shifts and spans them', () => {
    expect(['2026-12', '2026-Q4', '2026', '2026-13', '2026-Q5', '', null].map(periodUnit)).toEqual(['month', 'quarter', 'year', null, null, null, null]);
    expect((['month', 'quarter', 'year'] as const).map((u) => periodOf('2026-11-30', u))).toEqual(['2026-11', '2026-Q4', '2026']);
    expect([shiftPeriod('2026-12', 1), shiftPeriod('2026-01', -1), shiftPeriod('2026-Q4', 1), shiftPeriod('2026-Q1', -5), shiftPeriod('2026', -3)]).toEqual(['2027-01', '2025-12', '2027-Q1', '2024-Q4', '2023']);
    expect(periodRange('2024-02')).toEqual({ start: '2024-02-01', end: '2024-02-29' });
    expect(periodRange('2026-Q2')).toEqual({ start: '2026-04-01', end: '2026-06-30' });
    expect(periodRange('2026')).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    expect(() => periodRange('x')).toThrow(RangeError);
  });
  it('names them', () => {
    expect(formatPeriod('2026-12', { locale: 'pl' })).toBe('grudzień 2026');
    expect(formatPeriod('2026-Q4', { quarter: pl.quarterOfYear })).toBe('IV kwartał 2026');
    expect(formatPeriod('2026-Q4')).toBe('Q4 2026');
    expect(formatPeriod('2026')).toBe('2026');
  });
});

it('search ignores case, accents and word order', () => {
  expect(matchesWords(foldText('Żółta Łódź sp. z o.o.'), 'lodz ZOLTA')).toBe(true);
  expect(matchesWords(foldText('Żółta Łódź'), 'lodz red')).toBe(false);
  expect(foldText('Straße Ærø')).toBe('strasse aero');
});

it('file sizes follow the locale', () => {
  expect(formatFileSize(999, 'en')).toBe('999 bytes');
  expect(formatFileSize(1, 'en')).toBe('1 byte');
  expect(formatFileSize(120, 'pl')).toMatch(/^120\sbajtów$/);
  expect(formatFileSize(21_700_000_000, 'en')).toBe('21.7 GB');
  expect(formatFileSize(217_400_000_000, 'en')).toBe('217 GB');
  expect(formatFileSize(999_600, 'en')).toBe('1 MB');
  expect(formatFileSize(999_400, 'en')).toBe('999 kB');
  expect(formatFileSize(340_000, 'en')).toBe('340 kB');
  expect(formatFileSize(1_240_000, 'pl')).toMatch(/^1,2\sMB$/);
});

describe('dictionaries', () => {
  it('Polish has every message, of the same kind, none left in English', () => {
    expect(Object.keys(pl).sort()).toEqual(Object.keys(en).sort());
    // Words that are the same in both languages.
    const same = new Set(['dayPattern', 'monthPattern']);
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(typeof pl[key], key).toBe(typeof en[key]);
      if (typeof en[key] === 'string' && !same.has(key)) expect(pl[key], key).not.toBe(en[key]);
    }
  });
  it('Polish plurals', () => {
    expect([1, 2, 5, 12, 22, 25].map(pl.tileCount)).toEqual(['1 kafelek', '2 kafelki', '5 kafelków', '12 kafelków', '22 kafelki', '25 kafelków']);
  });
  it('missing messages fall back to English', () => {
    expect(mergeMessages({ search: 'Szukaj', close: undefined })).toMatchObject({ search: 'Szukaj', close: 'Close', cancel: 'Cancel' });
    expect(mergeMessages(undefined)).toBe(en);
  });
});
