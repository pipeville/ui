import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { appThemeCss, defineTheme, ThemeScope, TOKENS, UIProvider } from '../src/index.js';
import { themeCss } from '../src/vite.js';

describe('defineTheme', () => {
  it('writes base, component and app tokens, with light/dark pairs as light-dark()', () => {
    const t = defineTheme({
      tokens: { '--accent': { light: '#0A7', dark: '#4D9' }, '--r-md': '10px' },
      components: { btn: { 'primary-bg': 'var(--accent)' }, card: { radius: '14px' } },
      vars: { '--app-brand': 'teal' },
    });
    expect(t.vars).toEqual({
      '--accent': 'light-dark(#0A7, #4D9)', '--r-md': '10px', '--btn-primary-bg': 'var(--accent)', '--card-radius': '14px', '--app-brand': 'teal',
    });
    expect(t.css()).toBe(':root {\n  --accent: light-dark(#0A7, #4D9);\n  --r-md: 10px;\n  --btn-primary-bg: var(--accent);\n  --card-radius: 14px;\n  --app-brand: teal;\n}');
  });

  it('extends other themes, later values winning', () => {
    const base = defineTheme({ tokens: { '--accent': 'red', '--surface': 'white' }, scheme: 'dark' });
    const t = defineTheme({ extends: base, tokens: { '--accent': 'blue' } });
    expect(t.vars).toEqual({ '--accent': 'blue', '--surface': 'white' });
    expect(t.scheme).toBe('dark');
    expect(t.css('.x')).toContain('color-scheme: dark;');
  });

  it('only accepts kit tokens in tokens and components', () => {
    // @ts-expect-error not a kit token
    defineTheme({ tokens: { '--nope': 'x' } });
    // @ts-expect-error not a button token
    defineTheme({ components: { btn: { nope: 'x' } } });
    expect(TOKENS.some((t) => t.name === '--btn-primary-bg')).toBe(true);
  });
});

describe('ThemeScope', () => {
  it('sets the theme as inline variables and the scheme as data-theme, without adding a box', () => {
    const t = defineTheme({ tokens: { '--surface': 'rgb(1, 2, 3)' } });
    const { container } = render(<ThemeScope theme={t} scheme="dark"><p>in</p></ThemeScope>);
    const el = container.querySelector<HTMLElement>('[data-pv="theme-scope"]')!;
    expect(el.dataset.theme).toBe('dark');
    expect(el.style.getPropertyValue('--surface')).toBe('rgb(1, 2, 3)');
    expect(el.className).toBe('pv-theme-scope');
  });

  it('UIProvider renders the app theme on :root and [data-theme] subtrees', () => {
    const t = defineTheme({ tokens: { '--accent': 'teal' } });
    render(<UIProvider theme={t}><p>app</p></UIProvider>);
    const style = [...document.querySelectorAll('style')].find((s) => s.textContent?.includes('--accent: teal'));
    expect(style?.textContent).toContain(':root, [data-theme] {');
  });
});

describe('changing the app theme at run time', () => {
  // React keeps a hoisted <style precedence> in <head> after it stops being rendered, so the kit switches
  // stale theme sheets off itself.
  const a = defineTheme({ tokens: { '--accent': 'tomato' } });
  const b = defineTheme({ tokens: { '--accent': 'plum' } });
  const sheet = (colour: string) => [...document.querySelectorAll('style')].find((s) => s.textContent?.includes(`--accent: ${colour}`));

  it('turns off the old sheet on a switch, back again, and with no theme', () => {
    const { rerender } = render(<UIProvider theme={a}><p>app</p></UIProvider>);
    expect(sheet('tomato')?.disabled).toBe(false);
    rerender(<UIProvider theme={b}><p>app</p></UIProvider>);
    expect(sheet('tomato')?.disabled).toBe(true);
    expect(sheet('plum')?.disabled).toBe(false);
    rerender(<UIProvider theme={a}><p>app</p></UIProvider>);
    expect(sheet('tomato')?.disabled).toBe(false);
    expect(sheet('plum')?.disabled).toBe(true);
    rerender(<UIProvider><p>app</p></UIProvider>);
    expect(sheet('tomato')?.disabled).toBe(true);
  });
});

describe('outer modes', () => {
  const panel = defineTheme({
    scheme: 'dark',
    tokens: { '--surface': '#111' },
    outer: { light: { tokens: { '--surface': '#222' } }, dark: { tokens: { '--surface': '#000' } } },
  });

  it('writes outer rules keyed on the root data-theme and the system preference', () => {
    const css = panel.css('.x');
    expect(css).toContain(":root[data-theme='light'] .x");
    expect(css).toContain(":root[data-theme='dark'] .x");
    expect(css).toMatch(/@media \(prefers-color-scheme: light\)\s*\{\s*:root:not\(\[data-theme='dark'\]\) \.x/);
    expect(css).toContain('--surface: #222');
    expect(css).toContain('--surface: #000');
    // Outer values are not part of the theme's own variables.
    expect(panel.vars['--surface']).toBe('#111');
  });

  it('ThemeScope renders the outer rules for its own scope', () => {
    const { container } = render(<ThemeScope theme={panel}><p>in</p></ThemeScope>);
    const scope = container.querySelector('[data-pv-scope]')!;
    const id = scope.getAttribute('data-pv-scope');
    expect(id).toBeTruthy();
    const css = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    expect(css).toContain(`:root[data-theme='dark'] [data-pv-scope="${id}"]`);
  });
});

describe('static theme CSS', () => {
  const theme = defineTheme({ tokens: { '--accent': { light: '#0F766E', dark: '#5EEAD4' } }, scheme: 'light' });

  it('appThemeCss writes :root and [data-theme] with the scheme', () => {
    const css = appThemeCss(theme);
    expect(css).toContain(':root, [data-theme]');
    expect(css).toContain('--accent: light-dark(#0F766E, #5EEAD4)');
    expect(css).toContain('color-scheme: light');
  });

  it('the themeCss Vite plugin inlines the theme and emits a stylesheet', () => {
    const plugin = themeCss({ theme });
    const html = plugin.transformIndexHtml('<html><head></head><body></body></html>');
    expect(html).toContain('<style data-pv-theme>');
    expect(html).toContain('--accent: light-dark(#0F766E, #5EEAD4)');
    const emitted: { fileName: string; source: string }[] = [];
    plugin.generateBundle.call({ emitFile: (f) => { emitted.push(f); return 'ref'; } });
    expect(emitted).toEqual([{ type: 'asset', fileName: 'pipeville-theme.css', source: appThemeCss(theme) }]);
    expect(themeCss({ theme, inline: false }).transformIndexHtml('<head></head>')).toBe('<head></head>');
  });
});

describe('built-in themes', () => {
  it('Dusk sets only tokens the kit reads, and pins no scheme', async () => {
    const { dusk } = await import('../src/index.js');
    const known = new Set(TOKENS.map((t) => t.name));
    expect(Object.keys(dusk.vars).filter((k) => !known.has(k))).toEqual([]);
    expect(dusk.scheme).toBeUndefined();
    expect(dusk.vars['--font-sans']).toContain('Manrope');
    expect(dusk.vars['--accent']).toBe('light-dark(#6A52E0, #B9A7FF)');
  });

  it('Porcelain resets every token Dusk changes to the kit default', async () => {
    const { dusk, porcelain } = await import('../src/index.js');
    expect(Object.keys(porcelain.vars).sort()).toEqual(Object.keys(dusk.vars).sort());
    expect(porcelain.vars['--accent']).toBe('light-dark(#2b4fe0, #8ba0ff)');
    expect(porcelain.vars['--card-border-width']).toBe('1px');
    expect(porcelain.vars['--btn-radius']).toBe('var(--control-radius, var(--r-md))');
  });

  it('either one can start an app theme', async () => {
    const { dusk, porcelain, themes } = await import('../src/index.js');
    const mine = defineTheme({ extends: dusk, tokens: { '--accent': '#0A7' } });
    expect(mine.vars['--accent']).toBe('#0A7');
    expect(mine.vars['--font-sans']).toBe(dusk.vars['--font-sans']);
    expect(defineTheme({ extends: porcelain }).vars['--r-md']).toBe('8px');
    expect(Object.keys(themes)).toEqual(['porcelain', 'dusk']);
  });

  it('is available without React from @pipeville/ui/theme', async () => {
    const entry = await import('../src/theme-entry.js');
    expect(entry.dusk.vars['--accent']).toBeDefined();
    expect(typeof entry.defineTheme).toBe('function');
  });
});
