import { useEffect, useState } from 'react';
import { themes, type ThemeName } from '@pipeville/ui';

// Which built-in theme the docs show (Porcelain or Dusk). Kept in localStorage so example frames follow the page.
const KEY = 'pv-docs-kit-theme';
const EVENT = 'pv-docs-kit-theme-change';

function read(): ThemeName {
  try { return localStorage.getItem(KEY) === 'dusk' ? 'dusk' : 'porcelain'; } catch { return 'porcelain'; }
}

export function useKitTheme(): [ThemeName, (t: ThemeName) => void] {
  const [name, setName] = useState<ThemeName>(read);
  useEffect(() => {
    const on = () => setName(read());
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) on(); };
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener('storage', onStorage); };
  }, []);
  const set = (t: ThemeName) => {
    try { localStorage.setItem(KEY, t); } catch { /* storage blocked: this page only */ }
    window.dispatchEvent(new Event(EVENT));
  };
  return [name, set];
}

/** The theme object for UIProvider: Porcelain is the kit's own CSS, so it needs none. */
export const themeFor = (name: ThemeName) => (name === 'porcelain' ? undefined : themes[name]);
