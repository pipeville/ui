// @pipeville/ui/theme: defineTheme without React, so build tools (vite.config, server templates) can import a theme.
import type { ComponentTokenName, TokenName } from './tokens.generated.js';

export type { TokenInfo, TokenName, BaseTokenName, ComponentTokenName } from './tokens.generated.js';

/** A token value: any CSS value, or a colour per scheme (written as light-dark(), so colours only). */
export type TokenValue = string | { light: string; dark: string };

type Bare<T> = T extends `--${infer R}` ? R : never;
type ComponentToken = Bare<ComponentTokenName>;
type Head<T> = T extends `${infer H}-${string}` ? H : never;
type Tail<T, H extends string> = T extends `${H}-${infer R}` ? R : never;

/** Component tokens nested by component: `{ btn: { 'primary-bg': '…' }, card: { radius: '12px' } }` sets --btn-primary-bg and --card-radius. */
export type ComponentTokens = { [H in Head<ComponentToken>]?: { [K in Tail<ComponentToken, H>]?: TokenValue } };

/** Color scheme a theme or scope forces. Omit to follow the user's choice (ThemeSwitch, or the OS). */
export type ColorScheme = 'light' | 'dark';

/** The token part of a theme: base tokens by name, component tokens nested, the app's own variables. */
export interface ThemeTokens {
  /** Base and component tokens by CSS name, e.g. `{ '--accent': { light: '#0A7', dark: '#4D9' }, '--r-md': '10px' }`. */
  tokens?: { [K in TokenName]?: TokenValue };
  /** Component tokens nested by component (same names without the prefix). */
  components?: ComponentTokens;
  /** The app's own custom properties, for its own CSS. Not checked against the kit. */
  vars?: Record<`--${string}`, TokenValue>;
}

export interface ThemeDefinition extends ThemeTokens {
  /** Themes to start from, applied in order; this definition's values win. */
  extends?: PipevilleTheme | readonly PipevilleTheme[];
  /** Pin the scheme (sets color-scheme). Omitted: light or dark follows ThemeSwitch or the OS. */
  scheme?: ColorScheme;
  /**
   * Values that depend on the app's scheme around the scope (ThemeScope only). A scope that pins its own
   * scheme, say a sidebar that is always dark, can't tell from light-dark() whether the app around it is
   * light or dark; `outer.light` applies while the app is light, `outer.dark` while it is dark.
   */
  outer?: { light?: ThemeTokens; dark?: ThemeTokens };
}

export interface PipevilleTheme {
  /** Every custom property the theme sets, with light/dark pairs already written as light-dark(). */
  readonly vars: Readonly<Record<string, string>>;
  readonly scheme?: ColorScheme;
  /** Extra variables per scheme of the app around the scope (see ThemeDefinition.outer). */
  readonly outer?: { readonly light?: Readonly<Record<string, string>>; readonly dark?: Readonly<Record<string, string>> };
  /**
   * The theme as CSS for `selector` (default :root). Unlayered, so it wins over the kit's @layer pipeville.
   * Includes the `outer` rules when the selector is not the root.
   */
  css(selector?: string): string;
  /** The theme's own variables as an inline style object (not `outer`), for one element and everything inside it. */
  style(): Record<string, string>;
}

const write = (v: TokenValue) => (typeof v === 'string' ? v : `light-dark(${v.light}, ${v.dark})`);

function collect(t: ThemeTokens, into: Record<string, string>) {
  for (const [name, v] of Object.entries(t.tokens ?? {})) if (v !== undefined) into[name] = write(v);
  for (const [group, parts] of Object.entries(t.components ?? {})) {
    for (const [part, v] of Object.entries((parts ?? {}) as Record<string, TokenValue | undefined>)) if (v !== undefined) into[`--${group}-${part}`] = write(v);
  }
  for (const [name, v] of Object.entries(t.vars ?? {})) into[name] = write(v);
  return into;
}

/**
 * Builds a theme from base tokens, component tokens and the app's own variables. Every token the kit reads can
 * be set; a theme never limits what an app can change. Apply it with UIProvider `theme` (whole app) or
 * ThemeScope (one subtree), or write `theme.css()` into a stylesheet (see `themeCss` in @pipeville/ui/vite).
 */
export function defineTheme(def: ThemeDefinition): PipevilleTheme {
  const vars: Record<string, string> = {};
  const outer: { light: Record<string, string>; dark: Record<string, string> } = { light: {}, dark: {} };
  const parents = def.extends ? (Array.isArray(def.extends) ? def.extends : [def.extends]) as readonly PipevilleTheme[] : [];
  let scheme: ColorScheme | undefined;
  for (const p of parents) {
    Object.assign(vars, p.vars); Object.assign(outer.light, p.outer?.light); Object.assign(outer.dark, p.outer?.dark);
    scheme = p.scheme ?? scheme;
  }
  collect(def, vars);
  if (def.outer?.light) collect(def.outer.light, outer.light);
  if (def.outer?.dark) collect(def.outer.dark, outer.dark);
  scheme = def.scheme ?? scheme;
  return makeTheme(vars, scheme, outer);
}

const block = (selector: string, vars: Record<string, string>, extra: string[] = []) =>
  `${selector} {\n${[...extra, ...Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`)].join('\n')}\n}`;

/** The rules that apply `vars` under `selector` while the app (the root) is in `scheme`. */
function outerCss(selector: string, scheme: ColorScheme, vars: Record<string, string>): string {
  if (!Object.keys(vars).length) return '';
  const other = scheme === 'dark' ? 'light' : 'dark';
  return [
    block(`:root[data-theme='${scheme}'] ${selector}`, vars),
    `@media (prefers-color-scheme: ${scheme}) {\n${block(`:root:not([data-theme='${other}']) ${selector}`, vars)}\n}`,
  ].join('\n');
}

export function makeTheme(vars: Record<string, string>, scheme?: ColorScheme, outer?: { light?: Record<string, string>; dark?: Record<string, string> }): PipevilleTheme {
  const frozen = Object.freeze({ ...vars });
  const out = { light: Object.freeze({ ...outer?.light }), dark: Object.freeze({ ...outer?.dark }) };
  const hasOuter = Object.keys(out.light).length + Object.keys(out.dark).length > 0;
  return {
    vars: frozen,
    scheme,
    outer: hasOuter ? out : undefined,
    css(selector = ':root') {
      const main = block(selector, frozen, scheme ? [`  color-scheme: ${scheme};`] : []);
      if (!hasOuter || selector === ':root') return main;
      return [main, outerCss(selector, 'light', out.light), outerCss(selector, 'dark', out.dark)].filter(Boolean).join('\n');
    },
    style() {
      return { ...frozen, ...(scheme ? { colorScheme: scheme } : {}) };
    },
  };
}

/** Short stable id for a theme's CSS (React hoists and dedupes <style> by href). */
export function themeId(theme: PipevilleTheme, selector = ':root'): string {
  const s = theme.css(selector);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `pv-theme-${(h >>> 0).toString(36)}`;
}

/**
 * The stylesheet UIProvider writes for an app theme: the theme on :root and on every [data-theme] subtree
 * (light-dark() resolves where a variable is declared, so a dark subtree needs the theme's colours declared on
 * it too), plus color-scheme when the theme pins one. Use it for pages rendered outside the app.
 */
export function appThemeCss(theme: PipevilleTheme): string {
  const vars = makeTheme({ ...theme.vars }).css(':root, [data-theme]');
  return theme.scheme ? `:root { color-scheme: ${theme.scheme}; }\n${vars}` : vars;
}

/** First family named in a font-family value, unquoted ('Manrope Variable', system-ui → Manrope Variable). */
export function firstFontFamily(value: string): string {
  return (value.split(',')[0] ?? '').trim().replace(/^['"]|['"]$/g, '');
}
