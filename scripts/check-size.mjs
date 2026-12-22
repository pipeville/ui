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

// Budgets in bytes. Measured at 0.10.0: 419 kB unpacked, 110 kB packed, 18 kB of CSS and 52 kB of JS gzipped.
// Raised at 0.13.0 for the filter bar kit (484 kB unpacked, 126 kB packed, 61 kB JS gzipped), with room for v0.7's
// moved-in components. Raised again at 0.14.0 (546 kB unpacked, 143 kB packed) for the moved-in data components;
// unpacked and packed size is what npm stores, not what apps ship (they tree-shake the JS). Charts (0.13.0) are their own entry with their own budget, apart from the main JS:
// only apps that import @pipeville/ui/charts load them (6 kB gzipped at 0.13.0, plus recharts itself).
// JS raised to 74 kB at the code-review fixes (Dec 18): main sat at 69.6 of 70 kB, and the review adds small
// shared internal modules (storage, platform). Each file is gzipped on its own, so splitting code costs a little.
// Package raised to 760 / 185 kB at 0.15.0 for legacy-classes.css (~98 kB, the old unprefixed class names,
// opt-in and left out of the styles budget) and the Prettier-formatted CSS sources; lower them when that file goes.
// From 0.15.0 the CSS is measured without comments and formatting whitespace (19.6 kB), as bundlers ship it.
// Raised for studio apps (Dec 20): RailShell, tiles, grid selection (+9 kB JS gzipped, +2 kB CSS) and the
// @pipeville/ui/dnd entry, which gets its own budget like charts (only apps that import it load it). Package
// 840 / 210 kB: those files plus their type declarations and the larger token reference. Then editor
// controls (Slider, SliderRow, ChoiceChips, SwatchPicker, SidePanel, FloatingPanel) and the phone More sheet:
// +3 kB JS gzipped, package 880 / 220 kB. Then menu choices, SortableList, ToolbarSeparator,
// avatar photos: JS 89 kB gzipped, package 900 / 226 kB.
// The CSS split (0.17.0): core.css, data.css and workspace.css each get a budget, so growth in one can't hide
// behind another. Apps that import core.css alone ship about 16 of the 23 kB. Each entry is measured with
// layers.css, as an app gets it; styles.css is now measured the same way (its files, not every file in dist).
// The split adds the entries and a layer name per file: styles 25 kB, package 910 / 230 kB.
// Tile groups, PageBar, PanelSection, big and success buttons: core.css 17 kB, workspace.css 6.5 kB, JS 91 kB,
// styles 25.5 kB, package 950 / 240 kB.
// Form-heavy apps (Dec 22): Combobox, typed dates and numbers, PeriodPicker, file inputs, Drawer, Stepper, table
// selection and totals, and every built-in text in a dictionary: core.css 21 kB, styles 29 kB, JS 117 kB,
// package 1,140 / 290 kB. The Polish dictionary is its own entry with its own budget.
const BUDGET = {
  'package (unpacked)': 1_140_000,
  'package (tarball)': 290_000,
  'styles.css (gzip, all files)': 29_000,
  'core.css (gzip)': 21_000,
  'data.css (gzip)': 5_000,
  'workspace.css (gzip)': 6_500,
  'JS (gzip, all but charts)': 117_000,
  'JS charts entry (gzip)': 9_000,
  'JS dnd entry (gzip)': 6_000,
  'JS locales entry (gzip)': 5_000,
};
const isCharts = (f) => /[/\\](charts\.js|components[/\\]Charts\.js)$/.test(f);
const isDnd = (f) => /[/\\](dnd\.js|components[/\\]TileDnd\.js)$/.test(f);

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

const pack = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))[0];
const sizes = {
  'package (unpacked)': pack.unpackedSize,
  'package (tarball)': pack.size,
  ...Object.fromEntries([['styles.css (gzip, all files)', 'index.css'], ...['core', 'data', 'workspace'].map((e) => [`${e}.css (gzip)`, `${e}.css`])]
    .map(([name, entry]) => [name, cssGz(['layers.css', ...cssFiles(styles, entry)].map((f) => join(styles, f)))])),
  'JS (gzip, all but charts)': gz(files.filter((f) => f.endsWith('.js') && !isCharts(f) && !isDnd(f) && !isLocales(f))),
  'JS charts entry (gzip)': gz(files.filter((f) => f.endsWith('.js') && isCharts(f))),
  'JS dnd entry (gzip)': gz(files.filter((f) => f.endsWith('.js') && isDnd(f))),
  'JS locales entry (gzip)': gz(files.filter((f) => isLocales(f))),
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
