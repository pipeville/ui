/// <reference types="vite/client" />
import { render } from '@testing-library/react';
import axe from 'axe-core';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { UIProvider } from '../src/index.js';

// Every docs example (site/src/examples), rendered and checked with axe for WCAG 2.2 A/AA problems that show
// without layout: names, roles, ARIA use, labels, list and table structure. jsdom computes no colours or
// sizes, so contrast and target size are checked in a real browser, not here.
const examples = import.meta.glob<{ default: ComponentType }>('../site/src/examples/**/*.tsx', { eager: true });

const options: axe.RunOptions = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  rules: { 'color-contrast': { enabled: false }, 'target-size': { enabled: false } },
};

function describeViolations(v: axe.Result[]) {
  return v.map((r) => `${r.id}: ${r.help}\n${r.nodes.map((n) => `  ${n.html.slice(0, 160)}`).join('\n')}`).join('\n');
}

describe('docs examples pass axe', () => {
  const ids = Object.keys(examples).map((p) => p.replace('../site/src/examples/', '').replace(/\.tsx$/, ''));
  it('finds the examples', () => expect(ids.length).toBeGreaterThan(100));

  it.each(ids)('%s', async (id) => {
    const { default: Example } = examples[`../site/src/examples/${id}.tsx`];
    const { container } = render(<UIProvider><Example /></UIProvider>);
    const { violations } = await axe.run(container, options);
    expect(describeViolations(violations)).toBe('');
  });
});
