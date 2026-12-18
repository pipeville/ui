import { describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
// @ts-expect-error -- plain build script, no types
import { legacyStylesheet, toLegacy } from '../scripts/legacy-css.mjs';

describe('legacy-classes.css', () => {
  it('renames only the classes that had no prefix before, and only in selectors', () => {
    expect(toLegacy('.pv-card .pv-heatmap, .pv-ftrig.pv-set:hover { color: var(--pv-card-x); }'))
      .toBe('.card .pv-heatmap, .ftrig.set:hover { color: var(--pv-card-x); }');
    expect(toLegacy('@media (max-width: 700px) { .pv-side { display: none; } }')).toBe('@media (max-width: 700px) { .side { display: none; } }');
  });

  it('covers every kit stylesheet and leaves no renamed class behind', () => {
    const all = legacyStylesheet(fileURLToPath(new URL('../src/styles', import.meta.url))) as string;
    const css = all.slice(all.indexOf('*/') + 2); // past the header comment
    expect(css).toContain('.card');
    expect(css).toContain('.btn2');
    expect(css).not.toMatch(/\.pv-(card|btn2|row|mono)\b/);
    expect(css).not.toContain('--surface:'); // tokens stay in tokens.css
  });
});
