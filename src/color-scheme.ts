// The person's light / dark choice: "system" follows the OS. Kept in localStorage and on <html data-theme>.
// (Not a theme: themes are defineTheme objects, see theming.tsx.)
import { useEffect, useState } from 'react';
import { readStored, writeStored } from './internal/storage.js';

/** Light, dark, or whatever the operating system says. */
export type SchemePreference = 'system' | 'light' | 'dark';
const KEY = 'pv-theme';
const EVENT = 'pv-theme-change';

/** The stored preference (default "system"). */
export function getColorScheme(): SchemePreference {
  const t = readStored(KEY);
  return t === 'light' || t === 'dark' ? t : 'system';
}

/** Applies a preference to the page (data-theme on <html>), remembers it, and tells every useColorScheme. */
export function applyColorScheme(t: SchemePreference) {
  if (t === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
  writeStored(KEY, t === 'system' ? null : t); // blocked storage: the scheme still applies for this page
  window.dispatchEvent(new CustomEvent<SchemePreference>(EVENT, { detail: t }));
}

/** The light / dark preference and a setter; every control using it stays in sync. */
export function useColorScheme(): [SchemePreference, (t: SchemePreference) => void] {
  const [t, setT] = useState<SchemePreference>(getColorScheme);
  useEffect(() => {
    const on = (e: Event) => setT((e as CustomEvent<SchemePreference>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return [t, applyColorScheme];
}

/** @deprecated Renamed to SchemePreference (a theme is a defineTheme object). */
export type Theme = SchemePreference;
/** @deprecated Renamed to getColorScheme. */
export const getTheme = getColorScheme;
/** @deprecated Renamed to applyColorScheme. */
export const applyTheme = applyColorScheme;
/** @deprecated Renamed to useColorScheme. */
export const useTheme = useColorScheme;
