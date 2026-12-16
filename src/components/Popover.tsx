import type { FormEvent, ReactNode } from 'react';
import { cx } from '../provider.js';

/**
 * A floating panel under a trigger, for content a Menu can't hold: forms, pickers, custom items.
 * Pair it with `usePopover()`: wrap the trigger and the Popover in a PopoverAnchor given `anchor`, toggle with `setOpen`. Outside clicks and Escape close it. Give `onSubmit` to make the
 * panel a padded form (inputs and buttons in a column); `padded` gives a plain panel the same layout.
 */
export function Popover({ open, align = 'start', onSubmit, padded, label, className, children }: {
  open: boolean;
  /** start: left edges line up with the trigger. end: right edges do. */
  align?: 'start' | 'end';
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  /** The form layout (padding, 280px column) without a <form>, e.g. for one input that applies on change. */
  padded?: boolean;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  if (!open) return null;
  const cls = cx('popover', align === 'end' && 'popover-end', (onSubmit || padded) && 'popover-form', className);
  return onSubmit
    ? <form className={cls} aria-label={label} onSubmit={onSubmit}>{children}</form>
    : <div className={cls} role="dialog" aria-label={label}>{children}</div>;
}

/**
 * The wrapper a Popover positions against: holds its trigger and the Popover, and takes `anchor` from
 * `usePopover()` so clicks inside don't close it.
 */
export function PopoverAnchor({ anchor, className, children }: { anchor: (el: HTMLElement | null) => void; className?: string; children: ReactNode }) {
  return <div ref={anchor} className={cx('relative', className)}>{children}</div>;
}

/** A row in a Popover list. `active` marks the current choice. */
export function PopoverItem({ active, onClick, className, children }: { active?: boolean; onClick: () => void; className?: string; children: ReactNode }) {
  return <button type="button" className={cx('popover-item', active && 'on', className)} aria-current={active || undefined} onClick={onClick}>{children}</button>;
}

export const PopoverSeparator = () => <div className="popover-sep" role="separator" />;
