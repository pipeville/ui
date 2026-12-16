import type { ReactNode } from 'react';

/** `code` spans in plain-string copy become <code>; anything else passes through. */
export function md(text: ReactNode): ReactNode {
  if (typeof text !== 'string') return text;
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}
