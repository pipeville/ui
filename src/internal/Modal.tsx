import { Dialog as Base } from '@base-ui/react/dialog';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { cx } from '../provider.js';
import { LayerContext } from './layer.js';
import { useThemeScope } from '../theming.js';

const FOCUSABLE = 'input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled):not([data-close])';

/**
 * The modal both Dialog and CommandPalette sit on (Base UI Dialog): portal, backdrop, focus trap with focus
 * returned on close, Escape and outside-press dismissal, page scroll lock and inert background.
 * Mounted means open; any dismissal calls `onClose`, and the owner unmounts it.
 */
export function Modal({ onClose, label, labelledBy, describedBy, className, part, children }: {
  onClose: () => void;
  /** Accessible name when there is no visible title. */
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  className?: string;
  /** data-pv value of the popup, e.g. "dialog" or "command-palette". */
  part: string;
  children: ReactNode;
}) {
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const scope = useThemeScope();
  const el = useRef<HTMLDivElement | null>(null);
  const ref = useCallback((node: HTMLDivElement | null) => { el.current = node; setPopup(node); }, []);
  return (
    <Base.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Base.Portal container={scope ?? undefined}>
        <Base.Backdrop className="pv-dialog-backdrop" data-pv="dialog-backdrop" />
        <Base.Viewport className="pv-dialog-viewport" data-pv="dialog-viewport">
          <Base.Popup ref={ref} className={cx('pv-dialog', className)} data-pv={part} aria-label={label}
            aria-labelledby={label ? undefined : labelledBy} aria-describedby={describedBy}
            initialFocus={() => el.current?.querySelector<HTMLElement>(FOCUSABLE) ?? true}>
            <LayerContext.Provider value={popup}>{children}</LayerContext.Provider>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}
