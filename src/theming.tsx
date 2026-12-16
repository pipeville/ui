import { createContext, useContext, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { LayerContext } from './internal/layer.js';
import { TOKENS, type TokenName } from './tokens.generated.js';

export { TOKENS, type TokenInfo, type TokenName } from './tokens.generated.js';

/** A token value: any CSS value, or a colour per scheme (written as light-dark(), so colours only). */
export type TokenValue = string | { light: string; dark: string };

type Bare<T> = T extends `--${infer R}` ? R : never;
type ComponentToken = Bare<Extract<(typeof TOKENS)[number], { tier: 'component' }>['name']>;
type Head<T> = T extends `${infer H}-${string}` ? H : never;
type Tail<T, H extends string> = T extends `${H}-${infer R}` ? R : never;

/** Component tokens nested by component: `{ btn: { 'primary-bg': '…' }, card: { radius: '12px' } }` sets --btn-primary-bg and --card-radius. */
export type ComponentTokens = { [H in Head<ComponentToken>]?: { [K in Tail<ComponentToken, H>]?: TokenValue } };

/** Color scheme a theme or scope forces. Omit to follow the user's choice (ThemeSwitch, or the OS). */
export type ColorScheme = 'light' | 'dark';

export interface ThemeDefinition {
  /** Themes to start from, applied in order; this definition's values win. */
  extends?: PipevilleTheme | readonly PipevilleTheme[];
  /** Base and component tokens by CSS name, e.g. `{ '--accent': { light: '#0A7', dark: '#4D9' }, '--r-md': '10px' }`. */
  tokens?: { [K in TokenName]?: TokenValue };
  /** Component tokens nested by component (same names without the prefix). */
  components?: ComponentTokens;
  /** The app's own custom properties, for its own CSS. Not type-checked against the kit. */
  vars?: Record<`--${string}`, TokenValue>;
  /** Pin the scheme (sets color-scheme). Omitted: light or dark follows ThemeSwitch or the OS. */
  scheme?: ColorScheme;
}

export interface PipevilleTheme {
  /** Every custom property the theme sets, with light/dark pairs already written as light-dark(). */
  readonly vars: Readonly<Record<string, string>>;
  readonly scheme?: ColorScheme;
  /** The theme as a CSS rule for `selector` (default :root). Unlayered, so it wins over the kit's @layer pipeville. */
  css(selector?: string): string;
  /** The theme as an inline style object, for one element and everything inside it. */
  style(): CSSProperties;
}

const known = new Set<string>(TOKENS.map((t) => t.name));
const write = (v: TokenValue) => (typeof v === 'string' ? v : `light-dark(${v.light}, ${v.dark})`);

/**
 * Builds a theme from base tokens, component tokens and the app's own variables. Every token the kit reads can
 * be set; a theme never limits what an app can change. Apply it with UIProvider `theme` (whole app) or
 * ThemeScope (one subtree), or write `theme.css()` into a stylesheet.
 */
export function defineTheme(def: ThemeDefinition): PipevilleTheme {
  const vars: Record<string, string> = {};
  const parents = def.extends ? (Array.isArray(def.extends) ? def.extends : [def.extends]) as readonly PipevilleTheme[] : [];
  let scheme: ColorScheme | undefined;
  for (const p of parents) { Object.assign(vars, p.vars); scheme = p.scheme ?? scheme; }
  for (const [name, v] of Object.entries(def.tokens ?? {})) if (v !== undefined) vars[name] = write(v);
  for (const [group, parts] of Object.entries(def.components ?? {})) {
    for (const [part, v] of Object.entries((parts ?? {}) as Record<string, TokenValue | undefined>)) {
      if (v === undefined) continue;
      const name = `--${group}-${part}`;
      if (!known.has(name) && isDev()) console.warn(`[pipeville/ui] defineTheme: ${name} is not a kit token.`);
      vars[name] = write(v);
    }
  }
  for (const [name, v] of Object.entries(def.vars ?? {})) vars[name] = write(v);
  scheme = def.scheme ?? scheme;
  return makeTheme(vars, scheme);
}

function makeTheme(vars: Record<string, string>, scheme?: ColorScheme): PipevilleTheme {
  const frozen = Object.freeze({ ...vars });
  return {
    vars: frozen,
    scheme,
    css(selector = ':root') {
      const lines = Object.entries(frozen).map(([k, v]) => `  ${k}: ${v};`);
      if (scheme) lines.unshift(`  color-scheme: ${scheme};`);
      return `${selector} {\n${lines.join('\n')}\n}`;
    },
    style() {
      return { ...frozen, ...(scheme ? { colorScheme: scheme } : {}) } as CSSProperties;
    },
  };
}

function isDev() {
  const g = globalThis as { process?: { env?: { NODE_ENV?: string } } };
  return g.process?.env?.NODE_ENV !== 'production';
}

/** Short stable id for a stylesheet's text (React hoists and dedupes <style> by href). */
export function themeId(theme: PipevilleTheme): string {
  const s = theme.css();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `pv-theme-${(h >>> 0).toString(36)}`;
}

/** Applies a theme to the whole document as an unlayered rule on :root and every [data-theme] subtree (UIProvider renders it). */
export function ThemeStyle({ theme }: { theme: PipevilleTheme }) {
  // Also on [data-theme] elements, like the kit's own tokens: light-dark() resolves where it is declared,
  // so a dark subtree needs the theme's colours declared on it too.
  const vars = makeTheme({ ...theme.vars }).css(':root, [data-theme]');
  const css = theme.scheme ? `:root { color-scheme: ${theme.scheme}; }\n${vars}` : vars;
  return <style href={themeId(theme)} precedence="pipeville-theme">{css}</style>;
}

/** The nearest ThemeScope's element: dialogs portal into it so they keep the scope's tokens. */
const ScopeContext = createContext<HTMLElement | null>(null);
export const useThemeScope = () => useContext(ScopeContext);

export interface ThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
  /** Tokens for this subtree. */
  theme?: PipevilleTheme;
  /** Force light or dark for this subtree (sets data-theme, so color-scheme and every light-dark() colour follow). */
  scheme?: ColorScheme;
  children?: ReactNode;
}

/**
 * Re-themes one subtree: a preview, an embedded widget, a dark sidebar in a light app. Renders a
 * display: contents wrapper, so it adds no box. Dialogs, menus and pickers opened inside portal into it.
 */
export function ThemeScope({ theme, scheme, style, className, children, ...rest }: ThemeScopeProps) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const outer = useContext(LayerContext);
  return (
    <div
      {...rest}
      ref={setEl}
      data-pv="theme-scope"
      className={className ? `theme-scope ${className}` : 'theme-scope'}
      data-theme={scheme ?? theme?.scheme}
      style={theme || style ? { ...theme?.style(), ...style } : undefined}
    >
      <ScopeContext.Provider value={el}>
        <LayerContext.Provider value={outer ?? el}>{children}</LayerContext.Provider>
      </ScopeContext.Provider>
    </div>
  );
}

/** Splits on commas outside parentheses. */
function splitTop(s: string): string[] {
  const out: string[] = []; let depth = 0; let start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) { out.push(s.slice(start, i).trim()); start = i + 1; }
  }
  out.push(s.slice(start).trim());
  return out;
}

/** Replaces each `fn(...)` call in `s` using `map(args)`. */
function replaceCalls(s: string, fn: string, map: (args: string[]) => string): string {
  let i = s.indexOf(`${fn}(`);
  while (i !== -1) {
    let depth = 0; let j = i + fn.length;
    for (; j < s.length; j++) {
      if (s[j] === '(') depth++;
      else if (s[j] === ')' && --depth === 0) break;
    }
    const rep = map(splitTop(s.slice(i + fn.length + 1, j)));
    s = s.slice(0, i) + rep + s.slice(j + 1);
    i = s.indexOf(`${fn}(`, i + rep.length);
  }
  return s;
}

/** Whether `el` renders dark: its color-scheme, as set by data-theme, a ThemeScope or the OS. */
export function isDarkAt(el: Element = document.documentElement): boolean {
  const probe = document.createElement('span');
  probe.style.color = 'light-dark(rgb(0, 0, 0), rgb(255, 255, 255))';
  probe.hidden = true;
  el.appendChild(probe);
  const dark = getComputedStyle(probe).color === 'rgb(255, 255, 255)';
  probe.remove();
  return dark;
}

/**
 * A token's value as `el` sees it (default: the document root), with var() references and light-dark()
 * resolved for that element's scheme. Tokens that are never declared resolve to their documented fallback.
 */
export function readToken(name: string, el: Element = document.documentElement): string {
  const dark = isDarkAt(el);
  const cs = getComputedStyle(el);
  const resolve = (value: string, depth: number): string => {
    if (depth > 12) return value;
    let v = replaceCalls(value, 'var', ([ref, ...fb]) => {
      const own = cs.getPropertyValue(ref).trim();
      if (own) return resolve(own, depth + 1);
      if (fb.length) return resolve(fb.join(', '), depth + 1);
      const info = TOKENS.find((t) => t.name === ref) as { fallback?: string } | undefined;
      return info?.fallback ? resolve(info.fallback, depth + 1) : '';
    });
    v = replaceCalls(v, 'light-dark', ([l, d]) => (dark ? d : l));
    return v;
  };
  return resolve(`var(${name})`, 0);
}
