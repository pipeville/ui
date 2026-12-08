import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../provider';

/** Bordered surface. `danger` tints it for destructive actions. */
export function Card({ as: Tag = 'div', lg, danger, className, ...rest }: HTMLAttributes<HTMLElement> & { as?: 'div' | 'section'; lg?: boolean; danger?: boolean }) {
  return <Tag className={cx('card', lg && 'lg', danger && 'danger-card', className)} {...rest} />;
}

export type PillTone = 'ok' | 'admin' | 'off' | 'warn' | 'bad';

export function Pill({ tone = 'off', dot, className, children }: { tone?: PillTone; dot?: boolean; className?: string; children: ReactNode }) {
  return <span className={cx('pill', `pill-${tone}`, className)}>{dot && <span className="dot" />}{children}</span>;
}

/** Round initials avatar. */
export function Avatar({ initials, size, dark, className }: { initials: string; size?: 'sm' | 'lg'; dark?: boolean; className?: string }) {
  return <span className={cx('av', dark && 'dark', size, className)} aria-hidden="true">{initials}</span>;
}

/** Two-letter initials from a name, falling back to the local part of an email address. */
export function initials(name: string | null | undefined, email?: string) {
  const src = (name || '').trim() || (email || '').split('@')[0];
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return '?';
  const s = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0];
  return s.toUpperCase();
}
