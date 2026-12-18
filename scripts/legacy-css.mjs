// Builds legacy-classes.css: the kit's rules again under the class names from before 0.15 (`.card`
// for `.pv-card`), for apps whose own markup still uses them. Opt-in, and to be removed in a later minor.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const OLD = new Set(JSON.parse(readFileSync(new URL('./legacy-classes.json', import.meta.url), 'utf8')));
const SKIP = new Set(['index.css', 'tokens.css', 'fonts.css', 'base.css', 'legacy-classes.css']);

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.css') && !SKIP.has(e.name) ? [join(dir, e.name)] : []).sort();

/** Renames the classes in every selector (the text before each `{`); declarations are left alone. */
export function toLegacy(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  let out = '';
  let last = 0;
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] !== '{') continue;
    let start = i - 1;
    while (start >= last && !';{}'.includes(clean[start])) start--;
    start++;
    const prelude = clean.slice(start, i);
    out += css.slice(last, start) + (prelude.trimStart().startsWith('@')
      ? css.slice(start, i)
      : css.slice(start, i).replace(/\.pv-([a-zA-Z_][\w-]*)/g, (m, name) => (OLD.has(name) ? `.${name}` : m)));
    last = i;
  }
  return out + css.slice(last);
}

export function legacyStylesheet(stylesDir) {
  const header = '/* Pipeville UI: the kit\'s classes under their names from before 0.15 (.card for .pv-card).\n'
    + '   Deprecated. Import after styles.css only while your markup still uses the old names. */\n';
  // Comments and indentation dropped: nobody edits this file, and it ships next to the real one.
  const min = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n').trim();
  return header + files(stylesDir).map((f) => min(toLegacy(readFileSync(f, 'utf8')))).join('\n') + '\n';
}
