#!/usr/bin/env node
// Size budget for the published package (run after `npm run build`; part of `npm run check:package`).
// Fails when the tarball, the styles or the JS grow past their budget, so growth is a decision, not an accident.
// Raise a budget in the same PR as the change that needs it, and say why in the changeset.
//
//   node scripts/check-size.mjs          check against the budgets
//   node scripts/check-size.mjs --json   print the sizes as JSON (for the Release PR body)
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { cssFiles } from './css-files.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const styles = join(dist, 'styles');
const kB = (n) => `${(n / 1000).toFixed(1)} kB`;

// Budgets in bytes, a little above what the kit measures now. Why each was raised is in CHANGELOG.md ("Size budgets").
// - Package: what npm stores, not what apps ship (they tree-shake the JS).
// - CSS: measured without comments and formatting whitespace, as bundlers ship it, and each entry with layers.css, as an
//   app gets it. The entries have their own budgets so growth in one can't hide behind another.
// - JS: every file gzipped on its own. Charts, dnd and locales are apart: only apps that import them load them.
const BUDGET = {
  'package (unpacked)': 1_185_000,
  'package (tarball)': 316_000,
  'styles.css (gzip, all files)': 31_000,
  'core.css (gzip)': 22_000,
  'data.css (gzip)': 5_500,
  'workspace.css (gzip)': 6_500,
  'JS (gzip, all but charts)': 137_000,
  'JS charts entry (gzip)': 9_000,
  'JS dnd entry (gzip)': 6_000,
  'JS locales entry (gzip)': 5_000,
  'auth-css entry (gzip)': 8_500,
};
const isCharts = (f) => /[/\\](charts\.js|components[/\\]Charts\.js)$/.test(f);
const isDnd = (f) => /[/\\](dnd\.js|components[/\\]TileDnd\.js)$/.test(f);

/** A string for servers: no app bundles it. It has a budget of its own. */
const isAuth = (f) => /[/\\]auth-css\.js$/.test(f);
const isLocales = (f) => /[/\\]locales\.js$/.test(f);

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const gz = (files) => gzipSync(Buffer.concat(files.map((f) => readFileSync(f)))).length;
// CSS is measured as a bundler ships it: comments and formatting whitespace stripped (the sources are Prettier-formatted).
const cssGz = (files) => gzipSync(files.map((f) => readFileSync(f, 'utf8')).join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')).length;

let files;
try { files = walk(dist); } catch { console.error('No dist/: run `npm run build` first.'); process.exit(1); }

const pack = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], shell: process.platform === 'win32' }))[0];
const sizes = {
  'package (unpacked)': pack.unpackedSize,
  'package (tarball)': pack.size,
  ...Object.fromEntries([['styles.css (gzip, all files)', 'index.css'], ...['core', 'data', 'workspace'].map((e) => [`${e}.css (gzip)`, `${e}.css`])]
    .map(([name, entry]) => [name, cssGz(['layers.css', ...cssFiles(styles, entry)].map((f) => join(styles, f)))])),
  'JS (gzip, all but charts)': gz(files.filter((f) => f.endsWith('.js') && !isCharts(f) && !isDnd(f) && !isLocales(f) && !isAuth(f))),
  'JS charts entry (gzip)': gz(files.filter((f) => f.endsWith('.js') && isCharts(f))),
  'JS dnd entry (gzip)': gz(files.filter((f) => f.endsWith('.js') && isDnd(f))),
  'JS locales entry (gzip)': gz(files.filter((f) => isLocales(f))),
  'auth-css entry (gzip)': gz(files.filter((f) => isAuth(f))),
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(sizes, null, 2));
  process.exit(0);
}

let failed = false;
for (const [name, size] of Object.entries(sizes)) {
  const over = size > BUDGET[name];
  failed ||= over;
  console.log(`${over ? '✗' : '✓'} ${name.padEnd(30)} ${kB(size).padStart(9)}  (budget ${kB(BUDGET[name])})`);
}
if (failed) {
  console.error('\nOver budget. Make it smaller, or raise the budget in scripts/check-size.mjs and say why in the changeset.');
  process.exit(1);
}
