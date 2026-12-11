import type { HTMLAttributes, ReactNode } from 'react';
import { cx, UILink } from '../provider';

export type CardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article';
  /** Larger corner radius (account pages, centered cards). */
  lg?: boolean;
  /** Danger-zone styling: red border and section title. */
  danger?: boolean;
  /**
   * Pads the card and stacks its children: `true` 20px 24px with a 16px gap, `'lg'` 28px with a 20px gap
   * (the sign-in card). Leave it off for a card made of SectionHeader + CardRow / Table rows, which pad themselves.
   */
  padded?: boolean | 'lg';
  /** Soft drop shadow, for a card that stands alone on the page background. */
  elevated?: boolean;
  /** Caps the width and fills up to it: sm 392px, md 408px, lg 640px. */
  width?: 'sm' | 'md' | 'lg';
  /** Centers children and text (confirmation and problem cards). */
  center?: boolean;
};

/**
 * Bordered surface: the one card component. Bare, it holds section headers and rows; `padded`,
 * `elevated`, `width` and `center` turn it into a standalone card (AuthCard is the sign-in preset).
 */
export function Card({ as: Tag = 'div', lg, danger, padded, elevated, width, center, className, ...rest }: CardProps) {
  return (
    <Tag
      className={cx('card', lg && 'lg', danger && 'danger-card', padded && (padded === 'lg' ? 'card-pad card-pad-lg' : 'card-pad'),
        elevated && 'card-elevated', width && `card-w-${width}`, center && 'card-center', className)}
      {...rest}
    />
  );
}

/** Padded block inside a bare Card, for a form or prose between section rows. */
export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('card-body', className)} {...rest} />;
}

/**
 * One row of a bare Card: a flex row with a divider above it. `lg` is the roomier account-page row,
 * `foot` the grey closing row for a summary or a quiet action. `justify="between"` for label + value.
 */
export function CardRow({ lg, foot, justify, align, wrap, className, ...rest }: HTMLAttributes<HTMLDivElement> & {
  lg?: boolean; foot?: boolean; justify?: 'between' | 'end'; align?: 'start' | 'baseline'; wrap?: boolean;
}) {
  return (
    <div
      className={cx('row', lg && 'lg', foot && 'foot', justify === 'between' ? 'justify-between' : justify === 'end' ? 'justify-end' : undefined,
        align === 'start' ? 'items-start' : align === 'baseline' ? 'items-baseline' : undefined, wrap && 'wrap', className)}
      {...rest}
    />
  );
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

/**
 * A person: initials avatar, name, and a muted second line (usually the email). Links the whole block
 * with `href`. Use it in table cells, member lists and "continue as" panels.
 */
export function Identity({ name, detail, initials: ini, email, avatar = 'default', size = 'md', suffix, href, className }: {
  name: ReactNode;
  /** Second line: email, role, last seen. */
  detail?: ReactNode;
  /** Avatar letters. Default: from `name` (when a string) and `email`. */
  initials?: string;
  /** Used for the avatar letters when the name is empty. Not shown unless also passed as `detail`. */
  email?: string;
  /** `dark` for the signed-in user, `dashed` for someone invited but not signed up yet. */
  avatar?: 'default' | 'dark' | 'dashed';
  /** sm: 24px avatar, one line of text at 13px · md: 30px · lg: 48px, for a page header. */
  size?: 'sm' | 'md' | 'lg';
  /** Muted text after the name, e.g. "· you". */
  suffix?: ReactNode;
  href?: string;
  className?: string;
}) {
  const letters = ini ?? initials(typeof name === 'string' ? name : null, email);
  const body = (
    <>
      <Avatar initials={letters} dark={avatar === 'dark'} size={size === 'md' ? undefined : size} className={avatar === 'dashed' ? 'av-dashed' : undefined} />
      <span className="identity-text">
        <span className="identity-name">{name}{suffix && <span className="identity-suffix"> {suffix}</span>}</span>
        {detail && <span className="identity-detail">{detail}</span>}
      </span>
    </>
  );
  const cls = cx('identity', `identity-${size}`, className);
  return href ? <UILink href={href} className={cx(cls, 'identity-link')}>{body}</UILink> : <span className={cls}>{body}</span>;
}
