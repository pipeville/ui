import { Popover as Base } from '@base-ui/react/popover';
import { createContext, useContext, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { closerFor } from '../internal/popover-registry.js';
import { cx } from '../provider.js';
import { useMergedRefs, type RootProps } from '../internal/props.js';
import { useLayer } from '../internal/layer.js';

/** The element a Popover positions against and treats as "inside" (set by PopoverAnchor). */
const AnchorContext = createContext<HTMLElement | null>(null);

/**
 * A floating panel under a trigger, for content a Menu can't hold: forms, pickers, custom items.
 * Pair it with `usePopover()`: wrap the trigger and the Popover in a PopoverAnchor given `anchor`, toggle with
 * `setOpen`. Give `onSubmit` to make the panel a padded form (inputs and buttons in a column); `padded` gives a
 * plain panel the same layout.
 *
 * Base UI does the rest: it positions the panel against the anchor (flipping above when there is no room below,
 * shifting to stay on screen), moves focus inside when it opens and gives it back when it closes, and reports
 * dismissals (outside click, Escape, focus leaving), which close it through `usePopover` or `onOpenChange`.
 * A press inside the anchor is not a dismissal, so the trigger's own toggle keeps working. The panel portals out
 * of the page (to the document, the nearest ThemeScope or the open dialog), so no stacking context, clipping
 * container or app rail covers it; style it through `className`.
 */
export function Popover({ open, onOpenChange, align = 'start', onSubmit, padded, label, className, children }: {
  open: boolean;
  /** Called with false when the person dismisses the panel. Not needed with usePopover, which closes it for you. */
  onOpenChange?: (open: boolean) => void;
  /** start: left edges line up with the trigger. end: right edges do. */
  align?: 'start' | 'end';
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  /** The form layout (padding, 280px column) without a <form>, e.g. for one input that applies on change. */
  padded?: boolean;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  // The anchor: the PopoverAnchor around it, else the element this Popover is rendered in (an app's own
  // `<div ref={anchor}>`), found through a hidden marker.
  const fromContext = useContext(AnchorContext);
  const [parent, setParent] = useState<HTMLElement | null>(null);
  const host = fromContext ?? parent;
  const layer = useLayer();
  // Focus goes back to whatever had it when the panel opened (normally the trigger that was just clicked).
  const opener = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => { if (open) opener.current = document.activeElement as HTMLElement | null; }, [open]);
  const cls = cx('pv-popover', (onSubmit || padded) && 'pv-popover-form', className);
  return (
    <>
      {!fromContext && <span hidden data-pv="popover-marker" ref={(n) => setParent(n?.parentElement ?? null)} />}
      {host && (
        <Base.Root open={open} modal={false}
          onOpenChange={(next, details) => {
            if (next) return;
            // The trigger lives in the anchor, outside the popup: pressing it (or focus moving to it) is not a
            // dismissal, its own click toggles the panel.
            if ((details.reason === 'outside-press' || details.reason === 'focus-out') && insideAnchor(host, details.event)) return;
            (onOpenChange ? () => onOpenChange(false) : closerFor(host))?.();
          }}>
          <Base.Portal container={layer ?? undefined}>
            <Base.Positioner className="pv-popover-positioner" anchor={host} side="bottom" align={align} sideOffset={6} positionMethod="fixed">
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

/** Whether a dismissing press or focus move lands inside the anchor (the trigger and its neighbours). */
function insideAnchor(host: HTMLElement, event: Event): boolean {
  const to = event instanceof FocusEvent ? event.relatedTarget : event.target;
  return to instanceof Node && host.contains(to);
}

/**
 * The wrapper a Popover positions against: holds its trigger and the Popover, and takes `anchor` from
 * `usePopover()` so the Popover can close itself and clicks inside don't count as outside.
 */
type PopoverAnchorOwn = { anchor: (el: HTMLElement | null) => void; children: ReactNode };
export function PopoverAnchor({ anchor, className, children, ref, ...rest }: PopoverAnchorOwn & RootProps<'div', PopoverAnchorOwn>) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const refs = useMergedRefs<HTMLDivElement>(setEl, anchor, ref);
  return (
    <div {...rest} ref={refs} className={cx('pv-relative', className)}>
      <AnchorContext.Provider value={el}>{children}</AnchorContext.Provider>
    </div>
  );
}

type PopoverItemOwn = { active?: boolean; onClick: () => void; className?: string; children: ReactNode };
/** A row in a Popover list. `active` marks the current choice. */
export function PopoverItem({ active, onClick, className, children, ...rest }: PopoverItemOwn & RootProps<'button', PopoverItemOwn>) {
  return <button {...rest} type="button" className={cx('pv-popover-item', active && 'pv-on', className)} aria-current={active || undefined} onClick={onClick}>{children}</button>;
}

type PopoverSeparatorOwn = object;
export const PopoverSeparator = ({ className, ...rest }: PopoverSeparatorOwn & RootProps<'div', PopoverSeparatorOwn>) => <div {...rest} className={cx('pv-popover-sep', className)} role="separator" />;
