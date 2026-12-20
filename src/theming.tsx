import { createContext, useContext, useEffect, useId, useLayoutEffect, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { LayerContext } from './internal/layer.js';
import { TOKENS } from './tokens.generated.js';
import { appThemeCss, firstFontFamily, themeId, type ColorScheme, type PipevilleTheme } from './theme-core.js';

export { TOKENS } from './tokens.generated.js';
export {
  defineTheme, themeId, appThemeCss,
  type TokenInfo, type TokenName, type BaseTokenName, type ComponentTokenName, type ComponentTokenGroups, type TokenValue, type ComponentTokens, type ColorScheme,
  type ThemeTokens, type ThemeDefinition, type PipevilleTheme,
} from './theme-core.js';

const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', 'inherit', 'initial']);
const warned = new Set<string>();

/** Dev only: warns once when a theme names a --font-sans / --font-mono family the page hasn't loaded. */
function useFontCheck(theme: PipevilleTheme | undefined) {
  useEffect(() => {
    if (!theme || !isDev() || typeof document === 'undefined' || !document.fonts) return;
    const families = ['--font-sans', '--font-mono'].map((k) => theme.vars[k]).filter(Boolean).map((v) => firstFontFamily(v!));
    let stop = false;
    void document.fonts.ready.then(() => {
      for (const f of families) {
        if (stop || GENERIC.has(f) || warned.has(f)) continue;
        if (![...document.fonts].some((ff) => ff.family.replace(/^['"]|['"]$/g, '') === f && ff.status !== 'error')) {
          warned.add(f);
          console.warn(`[pipeville/ui] The theme uses the font "${f}", but the page has no @font-face for it, so the browser falls back. Themes don't load fonts: import it in the app (e.g. @fontsource).`);
        }
      }
    });
    return () => { stop = true; };
  }, [theme]);
}

function isDev() {
  const g = globalThis as { process?: { env?: { NODE_ENV?: string } } };
  return g.process?.env?.NODE_ENV !== 'production';
}

// React hoists a <style href precedence> into <head> and keeps it there after the component stops rendering it
// (unmount, or a new href), so a theme changed at run time would leave the old sheet in force, and switching back
// would lose to the newer sheet. Each slot (the app theme, or one ThemeScope) keeps only its current sheets enabled.
const slotSheets = new Map<string, Set<string>>();
const sheetUsers = new Map<string, number>();

function syncSlot(slot: string) {
  for (const href of slotSheets.get(slot) ?? []) {
    const el = document.querySelector<HTMLStyleElement>(`style[data-href="${href}"]`);
    if (el) el.disabled = !sheetUsers.get(href);
  }
}

function useCurrentSheet(slot: string, href: string | null) {
  useLayoutEffect(() => {
    if (!href) return;
    let seen = slotSheets.get(slot);
    if (!seen) slotSheets.set(slot, (seen = new Set()));
    seen.add(href);
    sheetUsers.set(href, (sheetUsers.get(href) ?? 0) + 1);
    syncSlot(slot);
    return () => {
      sheetUsers.set(href, sheetUsers.get(href)! - 1);
      syncSlot(slot);
    };
  }, [slot, href]);
}

/** Applies a theme to the whole document as an unlayered rule on :root and every [data-theme] subtree (UIProvider renders it). */
export function ThemeStyle({ theme }: { theme: PipevilleTheme }) {
  useFontCheck(theme);
  useCurrentSheet('app', themeId(theme));
  return <style href={themeId(theme)} precedence="pipeville-theme">{appThemeCss(theme)}</style>;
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
  const layer = useContext(LayerContext);
  const id = useId();
  useFontCheck(theme);
  // A theme with `outer` values needs selectors (the app's scheme lives on <html>), so it goes in a scoped
  // stylesheet instead of the inline style.
  const sheet = theme?.outer ? theme.css(`[data-pv-scope="${id}"]`) : null;
  useCurrentSheet(id, sheet ? themeId(theme!, id) : null);
  return (
    <div
      {...rest}
      ref={setEl}
      data-pv="theme-scope"
      data-pv-scope={sheet ? id : undefined}
      className={className ? `pv-theme-scope ${className}` : 'pv-theme-scope'}
      data-theme={scheme ?? theme?.scheme}
      style={(theme && !sheet) || style ? { ...(sheet ? undefined : theme?.style()), ...style } as CSSProperties : undefined}
    >
      {sheet && <style href={themeId(theme!, id)} precedence="pipeville-theme">{sheet}</style>}
      <ScopeContext.Provider value={el}>
        <LayerContext.Provider value={layer ?? el}>{children}</LayerContext.Provider>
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
