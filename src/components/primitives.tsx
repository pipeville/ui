import { Children, type ComponentPropsWithRef, type ReactNode } from 'react';
import { IX } from '../icons.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

/* ---------- Chips ---------- */

type ChipOwn = { href?: string; onRemove?: () => void; removeLabel?: string; className?: string; children: ReactNode };
/** Small monospace tag. A link with `href`; shows a remove button with `onRemove`. */
export function Chip({ href, onRemove, removeLabel, className, children, ...rest }: ChipOwn & RootProps<'span', ChipOwn>) {
  const m = useMessages();
  if (href) return <UILink {...(rest as RootProps<'a'>)} href={href} className={cx('pv-chip', className)}>{children}</UILink>;
  return (
    <span {...rest} className={cx('pv-chip', className)}>
      {children}
      {onRemove && <button type="button" aria-label={removeLabel ?? m.remove} onClick={onRemove}><IX size={12} /></button>}
    </span>
  );
}

/** Wrapping row of chips. Shows `empty` when it has no children. */
export function ChipList({ empty, className, children, ...rest }: ComponentPropsWithRef<'span'> & { empty?: ReactNode }) {
  if (!Children.toArray(children).length) return empty === undefined ? null : <span className="pv-mut" {...rest}>{empty}</span>;
  return <span className={cx('pv-chips', className)} {...rest}>{children}</span>;
}

/* ---------- Key / value ---------- */

/**
 * Label + value row inside a Card. `inline` (default): label left, value right-aligned.
 * `grid`: fixed label column with a monospace value, for technical details (IDs, URIs).
 */
export function KeyValue({ label, layout = 'inline', plain, align, className, children, ...rest }: Omit<ComponentPropsWithRef<'div'>, 'children'> & {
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
      <div className={cx('pv-kv-grid', align && 'pv-items-center', className)} {...rest}>
        <span className="pv-k">{label}</span>
        {plain ? <span className="pv-min-0">{children}</span> : <span className="pv-v">{children}</span>}
      </div>
    );
  }
  return <div className={cx('pv-kv', align && 'pv-items-center', className)} {...rest}><span className="pv-mut">{label}</span><span>{children}</span></div>;
}

/** Tinted inset block for a few facts (sign-in context, invite details). */
export function Panel({ row, className, ...rest }: ComponentPropsWithRef<'div'> & { row?: boolean }) {
  return <div className={cx('pv-panel', row && 'pv-panel-h', className)} {...rest} />;
}

type PanelRowOwn = { label: ReactNode; children: ReactNode };
/** Muted label left, value right; for use in a Panel. */
export function PanelRow({ label, children, className, ...rest }: PanelRowOwn & RootProps<'div', PanelRowOwn>) {
  return <div {...rest} className={cx('pv-panel-row', className)}><span>{label}</span>{children}</div>;
}

/* ---------- Icon tiles ---------- */

export type IconTileTone = 'accent' | 'ok' | 'warn' | 'bad' | 'neutral' | 'info';

type IconTileOwn = {
  shape?: 'round' | 'square' | 'row'; tone?: IconTileTone; className?: string; children: ReactNode;
};
/**
 * Icon on a tinted tile. `round` (48px, page heroes), `square` (44px, problem cards), `row` (32px, list rows).
 * Defaults: round → accent, square → warn, row → neutral.
 */
export function IconTile({ shape = 'round', tone, className, children, ...rest }: IconTileOwn & RootProps<'span', IconTileOwn>) {
  const t = tone ?? (shape === 'round' ? 'accent' : shape === 'square' ? 'warn' : 'neutral');
  return <span {...rest} className={cx('pv-tile', `pv-tile-${shape}`, `pv-tile-${t}`, className)} aria-hidden="true">{children}</span>;
}

/* ---------- Small text pieces ---------- */

type TextDividerOwn = { children: ReactNode };
/** Horizontal rule with centered text ("or use another account"). */
export const TextDivider = ({ children, className, ...rest }: TextDividerOwn & RootProps<'div', TextDividerOwn>) => <div {...rest} className={cx('pv-or', className)}>{children}</div>;

type EyebrowOwn = { children: ReactNode };
/** Small uppercase label above a group of controls. */
export const Eyebrow = ({ children, className, ...rest }: EyebrowOwn & RootProps<'span', EyebrowOwn>) => <span {...rest} className={cx('pv-eyebrow', className)}>{children}</span>;

type ContextPillOwn = { className?: string; children: ReactNode };
/** Grey rounded tag that gives context above a title ("Continuing to Grafana"). */
export const ContextPill = ({ className, children, ...rest }: ContextPillOwn & RootProps<'span', ContextPillOwn>) =>
  <span {...rest} className={cx('pv-context-pill', className)}>{children}</span>;

/* ---------- Rows and lists ---------- */

/** Full-width bordered button for picking between alternatives (other sign-in methods…). */
export function OptionButton({ className, ...rest }: ComponentPropsWithRef<'button'>) {
  return <button type="button" className={cx('pv-alt', className)} {...rest} />;
}

type RowTitleOwn = { title: ReactNode; description?: ReactNode; size?: 'sm'; className?: string };
/**
 * A title over a muted description, taking the free space of a row: the text part of a CardRow
 * (a session, a 2FA method, a member). `size="sm"` is the denser one SettingRow uses.
 */
export function RowTitle({ title, description, size, className, ...rest }: RowTitleOwn & RootProps<'div', RowTitleOwn>) {
  return (
    <div {...rest} className={cx('pv-row-title', size === 'sm' && 'pv-text-sm', className)}>
      <div className="pv-medium">{title}</div>
      {description && <div className={cx('pv-muted', size === 'sm' ? 'pv-text-xs' : 'pv-text-sm')}>{description}</div>}
    </div>
  );
}

type SettingRowOwn = {
  title: ReactNode; description?: ReactNode; action?: ReactNode; danger?: boolean; className?: string;
};
/** Setting with a title, a muted description and a control on the right. `danger` for a danger-zone card. */
export function SettingRow({ title, description, action, danger, className, ...rest }: SettingRowOwn & RootProps<'div', SettingRowOwn>) {
  return (
    <div {...rest} className={cx(danger ? 'pv-danger-row' : 'pv-setting-row', className)}>
      <RowTitle title={title} description={description} size="sm" />
      {action}
    </div>
  );
}

type PickListOwn = { children: ReactNode };
/** Scrollable bordered list of choices (add member, allow app). */
export const PickList = ({ children, className, ...rest }: PickListOwn & RootProps<'div', PickListOwn>) => <div {...rest} className={cx('pv-pick', className)}>{children}</div>;

/** One choice in a PickList. */
export function PickItem(props: ComponentPropsWithRef<'button'>) {
  return <button type="button" {...props} />;
}

type KbdOwn = { children: ReactNode };
/** A key on the keyboard, for shortcut hints: <Kbd>⌘</Kbd><Kbd>K</Kbd>. */
export const Kbd = ({ children, className, ...rest }: KbdOwn & RootProps<'kbd', KbdOwn>) => <kbd {...rest} className={cx('pv-kbd', className)}>{children}</kbd>;
