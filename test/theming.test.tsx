import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { defineTheme, ThemeScope, TOKENS, UIProvider } from '../src/index.js';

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
    expect(el.className).toBe('theme-scope');
  });

  it('UIProvider renders the app theme on :root and [data-theme] subtrees', () => {
    const t = defineTheme({ tokens: { '--accent': 'teal' } });
    render(<UIProvider theme={t}><p>app</p></UIProvider>);
    const style = [...document.querySelectorAll('style')].find((s) => s.textContent?.includes('--accent: teal'));
    expect(style?.textContent).toContain(':root, [data-theme] {');
  });
});
