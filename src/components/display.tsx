import { useRef, useState, type ComponentPropsWithRef, type ElementType, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { useMergedRefs, type RootProps } from '../internal/props.js';
import { useScrollTabStop } from '../internal/scroll.js';
import { cx, UILink } from '../ui-context.js';
import { CopyButton } from './Button.js';

export type CardProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> } & {
  as?: 'div' | 'section' | 'article' | 'form';
  /** Larger corner radius (account pages, centered cards). */
  lg?: boolean;
  /** Danger-zone styling: red border and section title. */
  danger?: boolean;
  /**
   * Pads the card and stacks its children: `true` 20px 24px with a 16px gap, `'sm'` 18px with a 12px gap (an
   * inline form above a list), `'lg'` 28px with a 20px gap (the sign-in card). Leave it off for a card made of
   * SectionHeader + CardRow / Table rows, which pad themselves.
   */
  padded?: boolean | 'sm' | 'lg';
  /** Grey background instead of the surface colour: a form panel that sits above a list. */
  subtle?: boolean;
  /** Soft drop shadow, for a card that stands alone on the page background. */
  elevated?: boolean;
  /** Caps the width and fills up to it: sm 392px, md 408px, lg 640px, xl 720px. */
  width?: 'sm' | 'md' | 'lg' | 'xl';
  /** Centers children and text (confirmation and problem cards). */
  center?: boolean;
};

/**
 * Bordered surface: the one card component. Bare, it holds section headers and rows; `padded`,
 * `elevated`, `width` and `center` turn it into a standalone card (AuthCard is the sign-in preset).
 */
export function Card({ as = 'div', lg, danger, padded, subtle, elevated, width, center, className, ...rest }: CardProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={cx('pv-card', lg && 'pv-lg', danger && 'pv-danger-card', padded && cx('pv-card-pad', padded !== true && `pv-card-pad-${padded}`), subtle && 'pv-card-subtle',
        elevated && 'pv-card-elevated', width && `pv-card-w-${width}`, center && 'pv-card-center', className)}
      {...rest}
    />
  );
}

/** Padded block inside a bare Card, for a form or prose between section rows. `compact` pads 16px (a chart, a loading placeholder). */
export function CardBody({ compact, className, ...rest }: ComponentPropsWithRef<'div'> & { compact?: boolean }) {
  return <div className={cx('pv-card-body', compact && 'pv-compact', className)} {...rest} />;
}

/**
 * One row of a bare Card: a flex row with a divider above it. `lg` is the roomier account-page row,
 * `foot` the grey closing row for a summary or a quiet action. `justify="between"` for label + value.
 */
export function CardRow({ lg, compact, foot, justify, align, wrap, className, ...rest }: ComponentPropsWithRef<'div'> & {
  lg?: boolean;
  /** Tighter 8px 16px row with a 10px gap: a bar of controls (a property picker) under a chart. */
  compact?: boolean;
  foot?: boolean; justify?: 'between' | 'end'; align?: 'start' | 'baseline'; wrap?: boolean;
}) {
  return (
    <div
      className={cx('pv-row', lg && 'pv-lg', compact && 'pv-compact', foot && 'pv-foot', justify === 'between' ? 'pv-justify-between' : justify === 'end' ? 'pv-justify-end' : undefined,
        align === 'start' ? 'pv-items-start' : align === 'baseline' ? 'pv-items-baseline' : undefined, wrap && 'pv-wrap', className)}
      {...rest}
    />
  );
}

/**
 * The small faint closing line of a report card: a source credit, "Newest 50 of 1,204", a note on the
 * chart above. Children sit at both ends (put an empty span first to push a lone item right).
 */
export function CardFoot({ as = 'div', className, ...rest }: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> } & { as?: 'div' | 'p' }) {
  const Tag = as as ElementType;
  return <Tag className={cx('pv-card-foot', className)} {...rest} />;
}

export type PillTone = 'ok' | 'admin' | 'off' | 'warn' | 'bad' | 'info';

type PillOwn = { tone?: PillTone; dot?: boolean; className?: string; children: ReactNode };
/** A small rounded status label ("Active", "Draft"), coloured by `tone`; `dot` puts a dot before the text. */
export function Pill({ tone = 'off', dot, className, children, ...rest }: PillOwn & RootProps<'span', PillOwn>) {
  return <span {...rest} className={cx('pv-pill', `pv-pill-${tone}`, className)}>{dot && <span className="pv-dot" />}{children}</span>;
}

type AvatarOwn = {
  initials: string;
  /** A profile photo, shown instead of the initials. */
  src?: string | null;
  size?: 'sm' | 'lg'; dark?: boolean; className?: string;
};
/** Round avatar: a photo when `src` is set, otherwise initials. Decorative: name the person next to it. */
export function Avatar({ initials, src, size, dark, className, ...rest }: AvatarOwn & RootProps<'span', AvatarOwn>) {
  return (
    <span {...rest} className={cx('pv-av', dark && 'pv-dark', size && `pv-${size}`, !!src && 'pv-av-photo', className)} aria-hidden="true">
      {src ? <img className="pv-av-img" src={src} alt="" loading="lazy" draggable={false} /> : initials}
    </span>
  );
}

type AppLogoOwn = {
  name: string; src?: string | null;
  /** Drawn when there is no logo, instead of the letters: a mark for a kind of thing. */
  icon?: ReactNode;
  size?: 'sm' | 'md' | 'lg'; className?: string;
};
/**
 * The mark of a third-party app, a site or a company: its logo when there is one and it loads, else `icon`, else one
 * or two letters from its name on a grey tile. sm is 24px (table rows, menus), md 36px (lists, cards), lg 40px (the
 * sign-in banner).
 */
export function AppLogo({ name, src, icon, size = 'md', className, ...rest }: AppLogoOwn & RootProps<'span', AppLogoOwn>) {
  const words = name.trim().split(/\s+/);
  // The address that failed, so a new one is tried again.
  const [broken, setBroken] = useState<string | null>(null);
  const letters = words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : name.slice(0, 1).toUpperCase();
  return (
    <span {...rest} className={cx('pv-app-ini', size !== 'md' && `pv-app-ini-${size}`, className)} aria-hidden="true">
      {src && src !== broken ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(src)} /> : icon ?? letters}
    </span>
  );
}

/** Two-letter initials from a name, falling back to the local part of an email address. */
export function initials(name: string | null | undefined, email?: string) {
  const src = (name || '').trim() || (email || '').split('@')[0];
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return '?';
  const s = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0];
  return s.toUpperCase();
}

type IdentityOwn = {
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
  /** Take the free space in a row. */
  grow?: boolean;
  className?: string;
};
/**
 * A person: initials avatar, name, and a muted second line (usually the email). Links the whole block
 * with `href`. Use it in table cells, member lists and "continue as" panels.
 */
export function Identity({ name, detail, initials: ini, email, avatar = 'default', size = 'md', suffix, href, grow, className, ...rest }: IdentityOwn & RootProps<'span', IdentityOwn>) {
  const letters = ini ?? initials(typeof name === 'string' ? name : null, email);
  const body = (
    <>
      <Avatar initials={letters} dark={avatar === 'dark'} size={size === 'md' ? undefined : size} className={avatar === 'dashed' ? 'pv-av-dashed' : undefined} />
      <span className="pv-identity-text">
        <span className="pv-identity-name">{name}{suffix && <span className="pv-identity-suffix"> {suffix}</span>}</span>
        {detail && <span className="pv-identity-detail">{detail}</span>}
      </span>
    </>
  );
  const cls = cx('pv-identity', `pv-identity-${size}`, grow && 'pv-grow', className);
  return href ? <UILink {...(rest as RootProps<'a'>)} href={href} className={cx(cls, 'pv-identity-link')}>{body}</UILink> : <span {...rest} className={cls}>{body}</span>;
}

/**
 * Preformatted monospace text in a sunken box: a snippet to copy, a request body, raw JSON. Long lines
 * wrap unless `nowrap` (then the box scrolls sideways, for code that must stay on one line); `scroll`
 * caps the height and scrolls the rest. `copy` adds a copy button in the corner.
 */
export function CodeBlock({ nowrap, scroll, copy, copyLabel, className, ref, ...rest }: ComponentPropsWithRef<'pre'> & {
  nowrap?: boolean; scroll?: boolean;
  /** A button that copies the text shown, or the text given here (a command without its prompt, a key shown in part). */
  copy?: boolean | string;
  /** Accessible name of the copy button, when a page has several: "Copy snippet". */
  copyLabel?: string;
}) {
  const [setPre, preTab] = useScrollTabStop();
  const own = useRef<HTMLPreElement>(null);
  const refs = useMergedRefs<HTMLPreElement>(setPre, own, ref);
  const pre = <pre tabIndex={preTab} {...rest} ref={refs} className={cx('pv-code-block', nowrap && 'pv-code-nowrap', scroll && 'pv-code-scroll', className)} />;
  if (!copy && copy !== '') return pre;
  return (
    <div className="pv-code-copy">
      {pre}
      <CopyButton iconOnly className="pv-code-copy-btn" ariaLabel={copyLabel} value={typeof copy === 'string' ? copy : () => own.current?.textContent ?? ''} />
    </div>
  );
}
