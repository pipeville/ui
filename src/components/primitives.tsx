import { Children, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { IX } from '../icons.js';
import { cx, UILink } from '../provider.js';

/* ---------- Chips ---------- */

/** Small monospace tag. A link with `href`; shows a remove button with `onRemove`. */
export function Chip({ href, onRemove, removeLabel, className, children }: {
  href?: string; onRemove?: () => void; removeLabel?: string; className?: string; children: ReactNode;
}) {
  if (href) return <UILink href={href} className={cx('chip', className)}>{children}</UILink>;
  return (
    <span className={cx('chip', className)}>
      {children}
      {onRemove && <button type="button" aria-label={removeLabel ?? 'Remove'} onClick={onRemove}><IX size={12} /></button>}
    </span>
  );
}

/** Wrapping row of chips. Shows `empty` when it has no children. */
export function ChipList({ empty, className, children, ...rest }: HTMLAttributes<HTMLSpanElement> & { empty?: ReactNode }) {
  if (!Children.toArray(children).length) return empty === undefined ? null : <span className="mut" {...rest}>{empty}</span>;
  return <span className={cx('chips', className)} {...rest}>{children}</span>;
}

/* ---------- Key / value ---------- */

/**
 * Label + value row inside a Card. `inline` (default): label left, value right-aligned.
 * `grid`: fixed label column with a monospace value, for technical details (IDs, URIs).
 */
export function KeyValue({ label, layout = 'inline', plain, align, className, children, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  label: ReactNode;
  layout?: 'inline' | 'grid';
  /** grid only: don't wrap the value in the monospace style (chips, prose). */
  plain?: boolean;
  /** `center` when the value is a control (a switch, a button) rather than text. */
  align?: 'center';
  children: ReactNode;
}) {
  if (layout === 'grid') {
    return (
      <div className={cx('kv-grid', align && 'items-center', className)} {...rest}>
        <span className="k">{label}</span>
        {plain ? <span className="min-0">{children}</span> : <span className="v">{children}</span>}
      </div>
    );
  }
  return <div className={cx('kv', align && 'items-center', className)} {...rest}><span className="mut">{label}</span><span>{children}</span></div>;
}

/** Tinted inset block for a few facts (sign-in context, invite details). */
export function Panel({ row, className, ...rest }: HTMLAttributes<HTMLDivElement> & { row?: boolean }) {
  return <div className={cx('panel', row && 'panel-h', className)} {...rest} />;
}

/** Muted label left, value right; for use in a Panel. */
export function PanelRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return <div className="panel-row"><span>{label}</span>{children}</div>;
}

/* ---------- Icon tiles ---------- */

export type IconTileTone = 'accent' | 'ok' | 'warn' | 'bad' | 'neutral' | 'info';

/**
 * Icon on a tinted tile. `round` (48px, page heroes), `square` (44px, problem cards), `row` (32px, list rows).
 * Defaults: round → accent, square → warn, row → neutral.
 */
export function IconTile({ shape = 'round', tone, className, children }: {
  shape?: 'round' | 'square' | 'row'; tone?: IconTileTone; className?: string; children: ReactNode;
}) {
  const t = tone ?? (shape === 'round' ? 'accent' : shape === 'square' ? 'warn' : 'neutral');
  return <span className={cx('tile', `tile-${shape}`, `tile-${t}`, className)} aria-hidden="true">{children}</span>;
}

/* ---------- Small text pieces ---------- */

/** Horizontal rule with centered text ("or use another account"). */
export const TextDivider = ({ children }: { children: ReactNode }) => <div className="or">{children}</div>;

/** Small uppercase label above a group of controls. */
export const Eyebrow = ({ children }: { children: ReactNode }) => <span className="eyebrow">{children}</span>;

/** Grey rounded tag that gives context above a title ("Continuing to Grafana"). */
export const ContextPill = ({ className, children }: { className?: string; children: ReactNode }) =>
  <span className={cx('context-pill', className)}>{children}</span>;

/* ---------- Rows and lists ---------- */

/** Full-width bordered button for picking between alternatives (other sign-in methods…). */
export function OptionButton({ className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cx('alt', className)} {...rest} />;
}

/**
 * A title over a muted description, taking the free space of a row: the text part of a CardRow
 * (a session, a 2FA method, a member). `size="sm"` is the denser one SettingRow uses.
 */
export function RowTitle({ title, description, size, className }: { title: ReactNode; description?: ReactNode; size?: 'sm'; className?: string }) {
  return (
    <div className={cx('grow', size === 'sm' && 'text-sm', className)}>
      <div className="medium">{title}</div>
      {description && <div className={cx('muted', size === 'sm' ? 'text-xs' : 'text-sm')}>{description}</div>}
    </div>
  );
}

/** Setting with a title, a muted description and a control on the right. `danger` for a danger-zone card. */
export function SettingRow({ title, description, action, danger, className }: {
  title: ReactNode; description?: ReactNode; action?: ReactNode; danger?: boolean; className?: string;
}) {
  return (
    <div className={cx(danger ? 'danger-row' : 'setting-row', className)}>
      <RowTitle title={title} description={description} size="sm" />
      {action}
    </div>
  );
}

/** Scrollable bordered list of choices (add member, allow app). */
export const PickList = ({ children }: { children: ReactNode }) => <div className="pick">{children}</div>;

/** One choice in a PickList. */
export function PickItem(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} />;
}

/** A key on the keyboard, for shortcut hints: <Kbd>⌘</Kbd><Kbd>K</Kbd>. */
export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="kbd">{children}</kbd>;
