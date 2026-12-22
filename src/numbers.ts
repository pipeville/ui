/**
 * Reading typed and pasted numbers in the person's own locale: "1 234,50 zł" in Polish, "$1,234.50" in English.
 * A text that could mean two different numbers is refused rather than guessed. Pure; NumberInput is built on it.
 */
import { numberFormat } from './internal/format.js';

export type NumberProblem = 'format' | 'decimals';
export type ParsedNumber = { value: number } | { problem: NumberProblem };

const currencies = /* @__PURE__ */ (() => {
  let codes: Set<string> | undefined;
  return () => (codes ??= new Set(typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('currency') : ['PLN', 'EUR', 'USD', 'GBP', 'CHF', 'CZK']));
})();

/** The locale's own decimal separator and digit grouping. */
function separators(locale: string | undefined) {
  const parts = numberFormat(locale, { numberingSystem: 'latn', useGrouping: 'always' }).formatToParts(123456789.5);
  const integers = parts.filter((p) => p.type === 'integer').map((p) => p.value.length);
  return {
    decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
    group: parts.find((p) => p.type === 'group')?.value ?? ',',
    /** 3 almost everywhere; 2 where numbers group as 12,34,56,789. */
    inner: integers.length > 2 ? integers[1]! : 3,
  };
}

/** Takes off what surrounds an amount: a currency symbol or code, %, and the field's own prefix and suffix. */
function bare(text: string, affixes: readonly string[]): string {
  let t = text.trim();
  for (let before = ''; before !== t;) {
    before = t;
    for (const a of [...affixes, 'zł', 'zl', 'Kč', 'kr', 'Ft', '%']) {
      if (!a) continue;
      if (t.toLowerCase().endsWith(a.toLowerCase())) t = t.slice(0, -a.length).trim();
      if (t.toLowerCase().startsWith(a.toLowerCase())) t = t.slice(a.length).trim();
    }
    t = t.replace(/^\p{Sc}|\p{Sc}$/u, '').trim();
    const code = /^[a-z]{3}(?![a-z])|(?<![a-z])[a-z]{3}$/i.exec(t)?.[0];
    if (code && currencies().has(code.toUpperCase())) t = (t.startsWith(code) ? t.slice(3) : t.slice(0, -3)).trim();
    // A sign in front of the symbol: -$5.
    t = t.replace(/^-\s*\p{Sc}\s*/u, '-');
  }
  return t;
}

/**
 * Reads a number the way `locale` writes it. "1,234" is 1234 in English and an error in Polish, where the comma is
 * the decimal separator, unless `decimals` allows three places. With both separators in the text the last one is the
 * decimal, so amounts pasted from elsewhere work when they are unambiguous.
 */
export function parseNumber(text: string, { locale, decimals, affixes = [] }: {
  locale?: string;
  /** The most decimal places allowed. */
  decimals: number;
  /** Texts to ignore around the number (the field's prefix and suffix). */
  affixes?: readonly string[];
}): ParsedNumber {
  let t = bare(text.replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(/[−–]/g, '-').replace(/\s/g, ' '), affixes);
  let sign = 1;
  if (/^\(.*\)$/.test(t)) { sign = -1; t = bare(t.slice(1, -1), affixes); }
  else if (/^-|-$/.test(t)) { sign = -1; t = bare(t.replace(/^-|-$/, ''), affixes); }
  t = t.replace(/[’']/g, ' ');
  if (!/\d/.test(t) || !/^[\d., ]+$/.test(t)) return { problem: 'format' };

  const own = separators(locale);
  const dots = t.split('.').length - 1;
  const commas = t.split(',').length - 1;
  let decimal: '.' | ',' | null = null;
  if (dots && commas) decimal = t.lastIndexOf('.') > t.lastIndexOf(',') ? '.' : ',';
  else if (dots + commas === 1) {
    const sep = dots ? '.' : ',';
    const looksGrouped = /^[1-9]\d{0,2}[.,]\d{3}$/.test(t);
    if (sep === own.decimal || t.includes(' ') || !looksGrouped) decimal = sep;
    else if (sep !== own.group) {
      // Neither the locale's decimal nor its group: a thousand to some, a fraction to others.
      if (decimals < 3) return { problem: 'format' };
      decimal = sep;
    }
  }

  const cut = decimal ? t.split(decimal) : [t, ''];
  if (cut.length !== 2) return { problem: 'format' };
  const [whole, fraction] = cut as [string, string];
  if (!/^\d*$/.test(fraction)) return { problem: 'format' };
  const groups = whole.split(/[., ]/);
  if (groups.length > 1) {
    const marks = new Set(whole.replace(/\d/g, ''));
    const last = groups.at(-1)!;
    const inner = groups.slice(1, -1);
    const even = (n: number) => inner.every((g) => g.length === n);
    if (marks.size > 1 || last.length !== 3 || !/^[1-9]\d{0,2}$/.test(groups[0]!) || !(even(3) || even(own.inner))) return { problem: 'format' };
  }
  if (fraction.length > decimals && !(decimals === 0 && /^0{1,2}$/.test(fraction))) return { problem: 'decimals' };
  const value = sign * Number(`${groups.join('') || '0'}.${fraction || '0'}`);
  return Number.isFinite(value) ? { value: value === 0 ? 0 : value } : { problem: 'format' };
}
