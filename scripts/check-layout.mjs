// Heavy check (not on every PR; see TESTING.md): what only a real layout can show, at phone width.
//
// 1. No example makes the page scroll sideways. What is too wide must scroll in its own frame.
// 2. The tooltip of every StatusBars bar stays on the screen, with its text inside it.
// 3. A sidebar menu taller than the screen scrolls, and everything in the sidebar can be reached.
// 4. A tall dialog fits an iPhone's screen, with its footer in reach.
//
// Run `npm run site:build` first. `--example=<group>/<Name>` checks one example.
import { chromium } from 'playwright';
import { exampleIds } from './examples.mjs';
import { serveSite } from './site-server.mjs';

// SettingsNav reaches the screen's edges on a phone, through the padding of the page around it: the example has none.
const BLEEDS = new Set(['shells/SettingsExample']);

const { base, close } = await serveSite();
const browser = await chromium.launch();
const examples = exampleIds();
const problems = [];

const check = async (ids) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' });
  for (const example of ids) {
    await page.goto('about:blank'); // hash routes: start each example fresh
    await page.goto(`${base}#/frame/example/${example}`);
    await page.waitForFunction(() => globalThis.document.getElementById('root')?.childElementCount);
    await page.waitForTimeout(100);
    const wide = await page.evaluate(() => globalThis.document.documentElement.scrollWidth - globalThis.innerWidth);
    if (wide > 0 && !BLEEDS.has(example)) problems.push(`${example}: the page scrolls ${wide}px sideways`);
    for (const row of await page.locator('.pv-status-bars-row').all()) {
      for (const bar of await row.locator('.pv-status-bar').all()) {
        await bar.hover({ force: true });
        const out = await page.evaluate(() => {
          const tip = globalThis.document.querySelector('.pv-chart-tip');
          if (!tip) return 'no tooltip';
          const box = tip.getBoundingClientRect();
          if (box.left < 0 || box.right > globalThis.innerWidth) return `tooltip off the screen (${Math.round(box.left)} to ${Math.round(box.right)}px)`;
          const spill = [...tip.querySelectorAll('*')].find((el) => el.getBoundingClientRect().right > box.right + 0.5 || el.scrollWidth > el.clientWidth + 1 && globalThis.getComputedStyle(el).display !== 'inline');
          return spill && `text runs out of the tooltip: ${spill.textContent.slice(0, 60)}`;
        });
        if (out) { problems.push(`${example}: ${out}`); break; }
      }
    }
  }
};
// Two pages side by side; each takes every other example.
await Promise.all([0, 1].map((k) => check(examples.filter((_, i) => i % 2 === k))));

const checkSidebar = async (width, height) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`${base}#/frame/example/shells/LongNav`);
  if (width <= 900) await page.locator('.pv-mobile-bar button').first().click();
  await page.locator('.pv-side').waitFor();
  const found = await page.evaluate(() => {
    const out = [];
    const doc = globalThis.document;
    const inView = (el) => {
      const box = el.getBoundingClientRect();
      return box.top >= -1 && box.bottom <= globalThis.innerHeight + 1 && el.contains(doc.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
    };
    const ends = ['.pv-side-search', '.pv-side-foot button'].map((c) => doc.querySelector(c));
    const short = globalThis.innerHeight <= 400;
    if (ends[0].offsetHeight < 34) out.push('the search is squashed');
    if (!short && !ends.every(inView)) out.push('the search or the account menu is off the screen');
    const items = [...doc.querySelectorAll('.pv-side .pv-nav')];
    if (items.some((el) => el.offsetHeight < 30)) out.push('the entries are squashed');
    items.at(-1).scrollIntoView({ block: 'nearest' });
    if (!inView(items.at(-1))) out.push('the last entry is out of reach');
    if (!short && !ends.every(inView)) out.push('the search or the account menu scrolls away');
    ends[1].scrollIntoView({ block: 'nearest' });
    if (!inView(ends[1])) out.push('the account menu is out of reach');
    return out;
  });
  for (const p of found) problems.push(`shells/LongNav at ${width}x${height}: ${p}`);
  await page.close();
};
if (examples.includes('shells/LongNav')) for (const size of [[390, 660], [1280, 500], [740, 340]]) await checkSidebar(...size);

// On iOS, vh counts the area behind the browser's toolbars. Chromium has none: give the vh tokens the values they'd have there.
const checkDialog = async (width, height, vh) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`${base}#/frame/example/overlay/FormDialogExample`);
  await page.addStyleTag({ content: `:root { --dialog-offset: ${vh * 0.12}px; --dialog-max-height: ${vh * 0.8}px; }` });
  await page.locator('button').first().click();
  await page.locator('.pv-dialog-foot').waitFor();
  const found = await page.evaluate(() => {
    const doc = globalThis.document;
    const body = doc.querySelector('.pv-dialog-body');
    body.append(Object.assign(doc.createElement('div'), { style: 'flex: none; height: 1500px' }));
    const out = [];
    if (doc.querySelector('.pv-dialog-foot').getBoundingClientRect().bottom > globalThis.innerHeight) out.push('the footer is off the screen');
    if (body.clientHeight < 60 || body.scrollHeight <= body.clientHeight) out.push('the body does not scroll');
    return out;
  });
  for (const p of found) problems.push(`A tall dialog at ${width}x${height}: ${p}`);
  await page.close();
};
if (examples.includes('overlay/FormDialogExample')) for (const size of [[390, 660, 745], [740, 330, 390]]) await checkDialog(...size);
await browser.close();
close();

for (const p of problems) console.log(`✗ ${p}`);
console.log(`${examples.length} examples at 390px: ${problems.length} layout problems.`);
if (problems.length) process.exit(1);
