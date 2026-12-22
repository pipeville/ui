import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
// @ts-expect-error -- plain build scripts, no types
import { cssFiles } from '../scripts/css-files.mjs';
// @ts-expect-error -- plain build scripts, no types
import { GROUPS, entries, layerOf } from '../scripts/gen-css-entries.mjs';

const styles = fileURLToPath(new URL('../src/styles', import.meta.url));
const src = fileURLToPath(new URL('../src', import.meta.url));
const groups = GROUPS as Record<string, { files: string[] }>;
const optional = Object.values(groups).flatMap((g) => g.files);

describe('core.css, data.css and workspace.css', () => {
  it('are up to date, and together are styles.css, each file once', () => {
    for (const [name, css] of Object.entries(entries() as Record<string, string>)) {
      expect(readFileSync(join(styles, name), 'utf8'), `${name}: run node scripts/gen-css-entries.mjs`).toBe(css);
    }
    const all: string[] = cssFiles(styles);
    const parts = ['core.css', 'data.css', 'workspace.css'].flatMap((e) => cssFiles(styles, e) as string[]);
    expect([...parts].sort()).toEqual([...all].sort());
  });

  it('give every file its own layer, in styles.css order', () => {
    const all: string[] = cssFiles(styles);
    const order = readFileSync(join(styles, 'layers.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(order.match(/pipeville\.[\w-]+/g)).toEqual(all.map(layerOf));
    for (const f of all) expect(readFileSync(join(styles, f), 'utf8').startsWith(`@layer ${layerOf(f)} {`), f).toBe(true);
  });

  it('define each token in one file, so that no component changes the size of another', () => {
    const where = new Map<string, Set<string>>();
    for (const f of cssFiles(styles) as string[]) {
      const css = readFileSync(join(styles, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [, body] of css.matchAll(/:where\(:root\)\s*\{([^}]*)\}/g)) {
        for (const [, name] of body.matchAll(/(--[\w-]+)\s*:/g)) where.set(name, (where.get(name) ?? new Set()).add(f));
      }
    }
    expect(where.size).toBeGreaterThan(100);
    expect([...where].filter(([, files]) => files.size > 1).map(([name, files]) => `${name}: ${[...files].join(', ')}`)).toEqual([]);
  });

  it('keep the classes a core component uses in core.css', () => {
    // Components whose styles are in data.css or workspace.css (data.tsx holds both Stat and the chart pieces).
    const notCore = new Set(['Charts.tsx', 'data.tsx', 'bars.tsx', 'Timeline.tsx', 'JsonView.tsx', 'Filters.tsx', 'Board.tsx',
      'Tile.tsx', 'TileDnd.tsx', 'SortableList.tsx', 'selection.tsx', 'controls.tsx', 'panels.tsx', 'RailShell.tsx']);
    const classes = (files: string[]) => new Set(files.flatMap((f) => [...readFileSync(join(styles, f), 'utf8').matchAll(/\.(pv-[\w-]+)/g)].map((m) => m[1])));
    const core = classes((cssFiles(styles, 'core.css') as string[]));
    const onlyOptional = [...classes(optional)].filter((c) => !core.has(c));
    const tsx = ['components', 'shells', 'internal'].flatMap((d) => readdirSync(join(src, d)).filter((f) => f.endsWith('.tsx') && !notCore.has(f)).map((f) => join(src, d, f)));
    const misses = tsx.flatMap((f) => {
      const code = readFileSync(f, 'utf8');
      return onlyOptional.filter((c) => new RegExp(`['"\` ]${c}['"\` ]`).test(code)).map((c) => `${f.slice(src.length + 1)} uses .${c}`);
    });
    expect(misses).toEqual([]);
  });
});
