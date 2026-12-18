// Heavy check (not on every PR; see TESTING.md): opens every docs page of the built site (site/dist) in
// Chromium, in the light and the dark scheme, and runs axe on it, for what jsdom can't check (colour contrast,
// links told apart from text, scrollable regions, real layout).
//
// Known problems are listed in scripts/a11y-baseline.json; the check fails only on new ones (a new rule on a
// page, or more elements failing it). Fix one, then shrink the baseline with `--update-baseline`.
// Run `npm run site:build` first. `--report` prints everything without failing; `--page=<slug>` checks one page.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../site/dist/', import.meta.url));
const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
const report = process.argv.includes('--report');
const update = process.argv.includes('--update-baseline');
const baselineFile = fileURLToPath(new URL('./a11y-baseline.json', import.meta.url));
const baseline = JSON.parse(await readFile(baselineFile, 'utf8').catch(() => '{}'));
const only = process.argv.find((a) => a.startsWith('--page='))?.slice(7);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const file = path === '/' || path === '\\' ? 'index.html' : path;
    const body = await readFile(join(root, file));
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
await page.goto(`${base}#/docs`);
await page.waitForSelector('a[href^="#/docs/"]');
const slugs = only ? [only] : [...new Set(await page.$$eval('a[href^="#/docs/"]', (as) => as.map((a) => a.getAttribute('href').slice('#/docs/'.length))))];

const problems = [];
for (const scheme of ['light', 'dark']) {
  await page.evaluate((s) => localStorage.setItem('pv-theme', s), scheme);
  for (const slug of slugs) {
    await page.goto(`${base}#/docs/${slug}`);
    await page.reload(); // hash routes: make sure the scheme and page start fresh
    await page.waitForSelector('main h1');
    await page.waitForTimeout(150); // charts and fonts settle
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => {
      // The page's example previews are what the kit ships; the docs chrome around them is checked too.
      const r = await globalThis.axe.run(globalThis.document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      return r.violations.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n').slice(1, 2).join('') })) }));
    });
    for (const v of violations) problems.push({ scheme, slug, ...v });
  }
}
await browser.close();
server.close();

// One key per rule, page and scheme; the value is how many elements fail it.
const key = (p) => `${p.id} ${p.slug} ${p.scheme}`;
const found = Object.fromEntries(problems.map((p) => [key(p), p.nodes.length]));
if (update) {
  await writeFile(baselineFile, `${JSON.stringify(Object.fromEntries(Object.entries(found).sort()), null, 2)}\n`);
  console.log(`Baseline written: ${Object.keys(found).length} known problems.`);
  process.exit(0);
}

const fresh = problems.filter((p) => !(key(p) in baseline) || p.nodes.length > baseline[key(p)]);
const fixed = Object.keys(baseline).filter((k) => !(k in found) || found[k] < baseline[k]);
for (const p of report ? problems : fresh) {
  console.log(`✗ ${p.slug} (${p.scheme}) ${p.id}: ${p.help}`);
  for (const n of p.nodes.slice(0, 5)) console.log(`    ${n.target}${n.summary ? ` (${n.summary.trim()})` : ''}`);
  if (p.nodes.length > 5) console.log(`    …and ${p.nodes.length - 5} more`);
}
console.log(`${slugs.length} pages × 2 schemes: ${problems.length} problems, ${problems.length - fresh.length} known (scripts/a11y-baseline.json), ${fresh.length} new.`);
if (fixed.length) console.log(`Fixed since the baseline (run with --update-baseline to lock it in):\n${fixed.map((k) => `  ${k}`).join('\n')}`);
if (fresh.length && !report) process.exit(1);
