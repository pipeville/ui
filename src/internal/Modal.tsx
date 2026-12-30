import { Dialog as Base } from '@base-ui/react/dialog';
import { useCallback, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { cx } from '../ui-context.js';
import { AskHost } from './ask-host.js';
import { LayerContext } from './layer.js';
import { useThemeScope } from '../theming.js';

/** What a dialog focuses when it opens: its first control, not a button inside a field's box. */
const FOCUSABLE = ['input:not(:disabled)', 'select:not(:disabled)', 'textarea:not(:disabled)', 'button:not(:disabled, [data-close])'].map((s) => `${s}:not(.pv-in-addon *)`).join(', ');

/** What to focus instead of the first control: a field's `name` or `id`, or a ref to any element. */
export type InitialFocus = string | RefObject<HTMLElement | null>;

function findFocus(popup: HTMLElement | null, wanted: InitialFocus | undefined): HTMLElement | null | undefined {
  const own = typeof wanted === 'string'
    ? [...(popup?.querySelectorAll<HTMLElement>('[name], [id]') ?? [])].find((el) => el.getAttribute('name') === wanted || el.id === wanted)
    : wanted?.current;
  return own ?? popup?.querySelector<HTMLElement>(FOCUSABLE);
}

/**
 * Asked before a dialog closes by itself (Escape, the backdrop, its Close button). Return false, or a promise of
 * false, to keep it open: unsaved changes.
 */
export type BeforeClose = () => boolean | void | Promise<boolean | void>;

/** `onClose` behind `beforeClose`; while an answer is pending, further tries do nothing. */
function useGuardedClose(onClose: () => void, beforeClose: BeforeClose | undefined) {
  const asking = useRef(false);
  return () => {
    if (!beforeClose) return onClose();
    if (asking.current) return;
    const answer = beforeClose();
    if (!(answer instanceof Promise)) { if (answer !== false) onClose(); return; }
    asking.current = true;
    void answer.then((ok) => { if (ok !== false) onClose(); }).finally(() => { asking.current = false; });
  };
}

/**
 * The modal both Dialog and CommandPalette sit on (Base UI Dialog): portal, backdrop, focus trap with focus
 * returned on close, Escape and outside-press dismissal, page scroll lock and inert background.
 * Mounted means open; any dismissal calls `onClose`, and the owner unmounts it.
 */
export function Modal({ onClose, beforeClose, initialFocus, label, labelledBy, describedBy, className, style, viewportClassName, part, children }: {
  onClose: () => void;
  beforeClose?: BeforeClose;
  initialFocus?: InitialFocus;
  /** Accessible name when there is no visible title. */
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  className?: string;
  style?: CSSProperties;
  /** Extra classes on the box that places the popup on the screen. */
  viewportClassName?: string;
  /** data-pv value of the popup, e.g. "dialog" or "command-palette". */
  part: string;
  /** A function gets the guarded close, for a Close button. */
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const close = useGuardedClose(onClose, beforeClose);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const scope = useThemeScope();
  const el = useRef<HTMLDivElement | null>(null);
  const ref = useCallback((node: HTMLDivElement | null) => { el.current = node; setPopup(node); }, []);
  return (
    <Base.Root open onOpenChange={(open) => { if (!open) close(); }}>
      <Base.Portal container={scope ?? undefined}>
        <Base.Backdrop className="pv-dialog-backdrop" data-pv="dialog-backdrop" />
        <Base.Viewport className={cx('pv-dialog-viewport', viewportClassName)} data-pv="dialog-viewport">
          <Base.Popup ref={ref} className={cx('pv-dialog', className)} style={style} data-pv={part} aria-label={label}
            aria-labelledby={label ? undefined : labelledBy} aria-describedby={describedBy}
            initialFocus={() => findFocus(el.current, initialFocus) ?? true}>
            <LayerContext.Provider value={popup}>
              {typeof children === 'function' ? children(close) : children}
              <AskHost modal />
            </LayerContext.Provider>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}
