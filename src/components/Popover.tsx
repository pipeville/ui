import { Popover as Base } from '@base-ui/react/popover';
import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { cx } from '../provider.js';

/**
 * A floating panel under a trigger, for content a Menu can't hold: forms, pickers, custom items.
 * Pair it with `usePopover()`: wrap the trigger and the Popover in a PopoverAnchor given `anchor`, toggle with `setOpen`. Outside clicks and Escape close it. Give `onSubmit` to make the
 * panel a padded form (inputs and buttons in a column); `padded` gives a plain panel the same layout.
 * Positioned by Base UI against its parent element (the anchor): it flips above when there is no room below,
 * shifts to stay on screen, moves focus inside when it opens and gives it back when it closes. It renders
 * inside the anchor, so the anchor's outside-click check and your CSS selectors still see it.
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
  const [host, setHost] = useState<HTMLElement | null>(null);
  // Focus goes back to whatever had it when the panel opened (normally the trigger that was just clicked).
  const opener = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => { if (open) opener.current = document.activeElement as HTMLElement | null; }, [open]);
  const cls = cx('popover', (onSubmit || padded) && 'popover-form', className);
  return (
    <>
      <span hidden data-pv="popover-marker" ref={(n) => setHost(n?.parentElement ?? null)} />
      {host && (
        // usePopover owns open/close (outside click, Escape): let Base UI's dismiss events reach its listeners.
        // Base UI positions, manages focus and wires ARIA.
        <Base.Root open={open} modal={false} onOpenChange={(next, details) => { if (!next) details.allowPropagation(); }}>
          <Base.Portal container={host}>
            <Base.Positioner className="popover-positioner" anchor={host} side="bottom" align={align} sideOffset={6} positionMethod="fixed">
              <Base.Popup className={cls} data-pv="popover" data-align={align} aria-label={label} finalFocus={opener}
                render={onSubmit ? <form onSubmit={onSubmit} /> : undefined}>
                {children}
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.Root>
      )}
    </>
  );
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
