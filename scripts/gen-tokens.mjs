#!/usr/bin/env node
// Builds src/tokens.generated.ts, the token reference, from the CSS and the components (run: `npm run gen:tokens`).
// `--check` fails instead of writing when the file is out of date (CI runs it through check:docs).
//
// Two kinds of tokens:
//  - declared on :root (tokens.css) or :where(:root) (components/*.css, shells/*.css): base scales, semantic
//    colours and literal component sizes. Colours are light-dark(light, dark).
//  - fallback tokens: never declared, read as var(--name, default) where they are used. Their default
//    points at a semantic token, so overriding that token on any subtree still reaches the component. Components
//    read a few this way too (SVG colours the charts pass as props), so src/**/*.tsx is scanned as well.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cssFiles } from './css-files.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const styles = join(root, 'src/styles');
const out = join(root, 'src/tokens.generated.ts');
// tokens.css, then every component and shell file, in cascade order (utilities declare no tokens).
const files = cssFiles(styles).filter((f) => f === 'tokens.css' || /^(components|shells)[/\\]/.test(f));

/** Splits on commas that are not inside parentheses. */
function splitTop(s) {
  const parts = []; let depth = 0; let start = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (s[i] === ',' && depth === 0) { parts.push(s.slice(start, i).trim()); start = i + 1; }
  }
  parts.push(s.slice(start).trim());
  return parts;
}

/** Returns the text inside the parentheses that open at `open`, and the index after the closing one. */
function inner(s, open) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0) return [s.slice(open + 1, i), i + 1];
  }
  throw new Error(`Unbalanced parentheses near: ${s.slice(open, open + 60)}`);
}

const BASE_GROUPS = [
  [/^--font-/, 'Type'], [/^--text-(2xs|xs|sm|base|md)$/, 'Type'], [/^--weight-/, 'Type'],
  [/^--r-/, 'Radii'], [/^--shadow-/, 'Shadows'], [/^--(chart|ramp|series)-/, 'Data'],
];
const baseGroup = (name) => BASE_GROUPS.find(([re]) => re.test(name))?.[1] ?? 'Colours';
// A component's tokens share its prefix, usually one word (--btn-*, --card-*). These components have two-word
// names; without the list, --icon-btn-radius would be filed under an "icon" component as "btn-radius".
const COMPOUND = ['icon-btn', 'section-head', 'admin-topbar'];
const componentGroup = (name) => COMPOUND.find((c) => name.startsWith(`--${c}-`)) ?? name.slice(2).split('-')[0];

const tokens = new Map();
const add = (t) => { if (!tokens.has(t.name)) tokens.set(t.name, t); };

for (const file of files) {
  const css = readFileSync(join(styles, file), 'utf8');
  const base = file === 'tokens.css';
  // Declared tokens: inside `:root {` / `:where(:root) {` blocks.
  const blockRe = base ? /(?:^|\n)\s*:root,\s*\[data-theme\]\s*\{\n([\s\S]*?)\n\s*\}/g : /:where\(:root\)\s*\{([\s\S]*?)\}/g;
  for (const [, body] of css.matchAll(blockRe)) {
    for (const m of body.matchAll(/(--[\w-]+):\s*([^;]+);[ \t]*(?:\/\*\s*([\s\S]*?)\s*\*\/)?/g)) {
      const [, name, raw, note] = m;
      const value = raw.trim().replace(/\s+/g, ' '); // one line, however the CSS wraps it
      const ld = /^light-dark\(/.test(value) && inner(value, value.indexOf('('))[1] === value.length ? splitTop(inner(value, value.indexOf('('))[0]) : null;
      add({ name, tier: base ? 'base' : 'component', group: base ? baseGroup(name) : componentGroup(name), ...(ld ? { light: ld[0], dark: ld[1] } : { value }), ...(note ? { note } : {}) });
    }
  }
}
// Fallback tokens: var(--name, default) where --name is declared nowhere.
const components = readdirSync(join(root, 'src'), { recursive: true }).map((f) => f.replace(/\\/g, '/')).filter((f) => f.endsWith('.tsx')).sort();
for (const file of [...files.map((f) => join(styles, f)), ...components.map((f) => join(root, 'src', f))]) {
  const css = readFileSync(file, 'utf8');
  for (let i = css.indexOf('var(--'); i !== -1; i = css.indexOf('var(--', i + 4)) {
    const [args] = inner(css, i + 3);
    const [name, ...rest] = splitTop(args);
    if (!rest.length || tokens.get(name)?.value !== undefined || tokens.get(name)?.light !== undefined) continue;
    add({ name, tier: 'component', group: componentGroup(name), fallback: rest.join(', ').replace(/\s+/g, ' ') });
  }
}

/** One line per component: its prefix and the rest of each of its token names. */
function groups() {
  const by = new Map();
  for (const t of list) if (t.tier === 'component') by.set(t.group, [...(by.get(t.group) ?? []), t.name.slice(t.group.length + 3)]);
  const key = (g) => (/^[a-z][a-z0-9]*$/.test(g) ? g : `'${g}'`);
  return [...by].map(([g, parts]) => `  ${key(g)}: ${parts.map((p) => `'${p}'`).join(' | ')};`).join('\n');
}

const list = [...tokens.values()].sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'base' ? -1 : 1));
const body = `// Generated by scripts/gen-tokens.mjs from src/styles and src/**/*.tsx. Do not edit; run \`npm run gen:tokens\`.

export interface TokenInfo {
  /** CSS custom property name. */
  name: string;
  /** base: scales and semantic colours (tokens.css). component: one component's part, variant or state. */
  tier: 'base' | 'component';
  /** Base group (Colours, Type, Radii...) or the component prefix (btn, card, menu...). */
  group: string;
  /** Declared value, for tokens set on :root. */
  value?: string;
  /** Light and dark values of a light-dark() colour. */
  light?: string;
  dark?: string;
  /** Default of a token that is never declared: what var(--name, fallback) resolves to when unset. */
  fallback?: string;
  note?: string;
}

/** Base tokens: scales and semantic colours. */
export type BaseTokenName =
${list.filter((t) => t.tier === 'base').map((t) => `  | '${t.name}'`).join('\n')};

/** Component tokens: one component's part, variant or state. */
export type ComponentTokenName =
${list.filter((t) => t.tier === 'component').map((t) => `  | '${t.name}'`).join('\n')};

/** Every token the kit reads. */
export type TokenName = BaseTokenName | ComponentTokenName;

/** Component tokens by component: the part of each name after the component's prefix (defineTheme \`components\`). */
export interface ComponentTokenGroups {
${groups()}
}

export const TOKENS: readonly TokenInfo[] = ${JSON.stringify(list, null, 1).replace(/\n\s*/g, ' ').replace(/\}, \{/g, '},\n  {').replace(/^\[ /, '[\n  ').replace(/ \]$/, ',\n]')};
`;

if (process.argv.includes('--check')) {
  if (readFileSync(out, 'utf8') !== body) {
    console.error('src/tokens.generated.ts is out of date with the CSS and components in src. Run `npm run gen:tokens` and commit the result.');
    process.exit(1);
  }
  console.log(`Token reference in sync: ${list.length} tokens.`);
} else {
  writeFileSync(out, body);
  console.log(`Wrote ${list.length} tokens to src/tokens.generated.ts.`);
}
