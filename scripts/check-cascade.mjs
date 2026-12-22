// Heavy check (not on every PR; see TESTING.md): finds styles that lose to a weaker rule because of their file.
//
// Every stylesheet of the kit is its own cascade layer, and a later layer beats an earlier one whatever the
// selectors: `.pv-card.pv-compact` in cards.css loses to a plain `.pv-card` in a later file. That is never what
// the author meant, and no screenshot of a single file shows it. This opens every example of the built site
// (site/dist) at a desktop and a phone width and, for each element and property, compares the rule that wins
// with the most specific rule that matches. States (:hover, :disabled) count as if they were on.
//
// To fix a report, move the two rules into one file, or give the losing one a class of its own.
// Two layers are left out: utilities is last so that a utility class always wins, and base (the defaults of plain
// elements) is first so that any class beats it.
// Run `npm run site:build` first. `--example=<group>/<Name>` checks one example.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveSite } from './site-server.mjs';

// Pairs that are meant to be this way: "losing selector < winning selector".
const INTENDED = new Set([
  '.pv-card.pv-lg < .pv-auth-card', // the sign-in card has a corner token of its own
  '.pv-kv > :last-child < .pv-datepicker-inline', // a calendar in a KeyValue row isn't aligned to the end
]);

const dir = fileURLToPath(new URL('../site/src/examples', import.meta.url));
const only = process.argv.find((a) => a.startsWith('--example='))?.slice(10);
const examples = only ? [only] : readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.tsx'))
  .map((e) => join(e.parentPath, e.name).slice(dir.length + 1, -4).replaceAll('\\', '/')).sort();

/** Runs in the page: "losing selector < winning selector { property }" for every clash. */
function findClashes() {
  const { document, matchMedia, CSSLayerStatementRule, CSSLayerBlockRule, CSSMediaRule, CSSStyleRule, CSSSupportsRule, CSSContainerRule } = globalThis;
  const STATE = /:(hover|focus-visible|focus-within|focus|active|disabled|enabled|checked|indeterminate|placeholder-shown|invalid)(?![\w-])/g;
  const PSEUDO = /::[\w-]+(\([^)]*\))?/g;

  /** Splits a selector list at its top-level commas. */
  const split = (list) => {
    const out = [''];
    let depth = 0;
    for (const c of list) {
      if (c === '(' || c === '[') depth++;
      if (c === ')' || c === ']') depth--;
      if (c === ',' && !depth) out.push('');
      else out[out.length - 1] += c;
    }
    return out.map((s) => s.trim());
  };
  const max = (list) => split(list).map(specificity).reduce((a, b) => (a > b ? a : b), 0);
  /** ids, classes and elements as one number. */
  function specificity(selector) {
    let total = 0;
    let s = selector;
    for (let m; (m = /:(where|is|not|has)\(/.exec(s));) {
      let end = m.index + m[0].length;
      for (let depth = 1; depth; end++) depth += s[end] === '(' ? 1 : s[end] === ')' ? -1 : 0;
      if (m[1] !== 'where') total += max(s.slice(m.index + m[0].length, end - 1));
      s = `${s.slice(0, m.index)}${s.slice(end)}`;
    }
    const count = (re) => { const n = s.match(re)?.length ?? 0; s = s.replace(re, ' '); return n; };
    total += count(/\[[^\]]*\]/g) * 100 + count(PSEUDO) + count(/#[\w-]+/g) * 10000;
    return total + count(/\.[\w-]+/g) * 100 + count(/:[\w-]+(\([^)]*\))?/g) * 100 + count(/[a-z][\w-]*/gi);
  }

  const order = [];
  const rules = [];
  const read = (list, layer) => {
    for (const r of list) {
      if (r instanceof CSSLayerStatementRule) for (const n of r.nameList) { if (!order.includes(n)) order.push(n); }
      else if (r instanceof CSSLayerBlockRule) {
        const name = layer ? `${layer}.${r.name}` : r.name;
        if (!order.includes(name)) order.push(name);
        read(r.cssRules, name);
      } else if (r instanceof CSSMediaRule) { if (matchMedia(r.conditionText).matches) read(r.cssRules, layer); }
      else if (r instanceof CSSSupportsRule) read(r.cssRules, layer);
      else if (r instanceof CSSContainerRule) continue; // whether it applies depends on the element
      else if (r instanceof CSSStyleRule && layer?.startsWith('pipeville.')) {
        for (const selector of split(r.selectorText)) {
          const pseudo = selector.match(PSEUDO)?.join('') ?? '';
          rules.push({
            selector, layer, pseudo, style: r.style, weight: specificity(selector), at: rules.length,
            plain: selector.replace(PSEUDO, '').replace(STATE, '').replace(/:(not|is|where)\(\s*\)/g, '').replace(/(^|[\s>+~])(?=$|[\s>+~])/g, (m, a) => (a.trim() ? `${a}*` : m)) || '*',
          });
        }
      }
    }
  };
  for (const sheet of document.styleSheets) read(sheet.cssRules, '');
  for (const r of rules) r.rank = order.indexOf(r.layer);

  const found = new Set();
  for (const el of document.querySelectorAll('body, body *')) {
    const best = new Map(); // pseudo-element + property: the rule that wins, and the most specific one
    for (const r of rules) {
      let hit = false;
      try { hit = el.matches(r.plain); } catch { /* a selector stripping broke */ }
      if (!hit) continue;
      for (const prop of r.style) {
        if (prop.startsWith('--') || r.style.getPropertyPriority(prop)) continue;
        const key = `${r.pseudo} ${prop}`;
        const b = best.get(key);
        if (!b) { best.set(key, { win: r, strong: r }); continue; }
        const later = (x, y, by) => by(x) > by(y) || (by(x) === by(y) && x.at > y.at);
        if (r.rank !== b.win.rank ? r.rank > b.win.rank : later(r, b.win, (x) => x.weight)) b.win = r;
        if (r.weight > b.strong.weight) b.strong = r;
      }
    }
    for (const [key, { win, strong }] of best) {
      const prop = key.split(' ').pop();
      if (win.weight >= strong.weight || win.layer === 'pipeville.utilities' || strong.layer === 'pipeville.base') continue;
      const [a, b] = [strong, win].map((r) => r.style.getPropertyValue(prop));
      if (a && a === b) continue;
      found.add(`${strong.selector} < ${win.selector} { ${prop} }  (${strong.layer.slice(10)}, ${win.layer.slice(10)})`);
    }
  }
  return [...found];
}

const { base, close } = await serveSite();
const browser = await chromium.launch();
const clashes = new Map();
await Promise.all([[1280, 900], [390, 800]].map(async ([width, height]) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  for (const example of examples) {
    await page.goto('about:blank'); // hash routes: start each example fresh
    await page.goto(`${base}#/frame/example/${example}`);
    await page.waitForFunction(() => globalThis.document.getElementById('root')?.childElementCount);
    await page.waitForTimeout(100);
    for (const c of await page.evaluate(findClashes)) {
      if (!INTENDED.has(c.split(' { ')[0])) clashes.set(c, (clashes.get(c) ?? new Set()).add(`${example} at ${width}px`));
    }
  }
}));
await browser.close();
close();

for (const [clash, where] of [...clashes].sort()) console.log(`✗ ${clash}\n    ${[...where].slice(0, 3).join(', ')}`);
console.log(`${examples.length} examples × 2 widths: ${clashes.size} styles lose to a weaker rule in a later file.`);
if (clashes.size) process.exit(1);
