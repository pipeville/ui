import { useCallback, useState } from 'react';

// localStorage that never throws: missing (SSR) or blocked storage reads as empty and drops writes.

export function readStored(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Writes `value` under `key`; null removes the key. */
export function writeStored(key: string, value: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* storage blocked: the value lives for this page only */ }
}

/**
 * An on/off state remembered in localStorage under `key` ('1' / '0'). Without a key it is plain state.
 * The stored value is read once, on mount.
 */
export function useStoredFlag(key: string | undefined, initial: boolean): [boolean, (next: boolean) => void] {
  const [value, setValue] = useState(() => {
    if (!key) return initial;
    const v = readStored(key);
    return v === null ? initial : v === '1';
  });
  const set = useCallback((next: boolean) => {
    setValue(next);
    if (key) writeStored(key, next ? '1' : '0');
  }, [key]);
  return [value, set];
}
