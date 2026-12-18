import { useEffect, useState } from 'react';
import { readStored, writeStored } from './internal/storage.js';

export type Theme = 'system' | 'light' | 'dark';
const KEY = 'pv-theme';
const EVENT = 'pv-theme-change';

export function getTheme(): Theme {
  const t = readStored(KEY);
  return t === 'light' || t === 'dark' ? t : 'system';
}

export function applyTheme(t: Theme) {
  if (t === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
  writeStored(KEY, t === 'system' ? null : t); // blocked storage: the theme still applies for this page
  window.dispatchEvent(new CustomEvent<Theme>(EVENT, { detail: t }));
}

/** Current theme preference and a setter; every control using it stays in sync. */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [t, setT] = useState<Theme>(getTheme);
  useEffect(() => {
    const on = (e: Event) => setT((e as CustomEvent<Theme>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return [t, applyTheme];
}
