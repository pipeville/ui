// Heavy check (not on every PR; see TESTING.md): what only a real layout can show, at phone width.
//
// 1. No example makes the page scroll sideways. What is too wide must scroll in its own frame.
// 2. The tooltip of every StatusBars bar stays on the screen, with its text inside it.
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
await browser.close();
close();

for (const p of problems) console.log(`✗ ${p}`);
console.log(`${examples.length} examples at 390px: ${problems.length} layout problems.`);
if (problems.length) process.exit(1);
