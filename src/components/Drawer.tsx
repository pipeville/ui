import { useId, type CSSProperties, type ReactNode } from 'react';
import { IX } from '../icons.js';
import { Modal, type BeforeClose, type InitialFocus } from '../internal/Modal.js';
import { cx, useMessages } from '../ui-context.js';
import { IconButton } from './Button.js';

/**
 * A dialog along the right edge, as high as the screen: a record's details or a longer form, with the list it came
 * from still visible behind. It is modal like Dialog: focus moves in and comes back, Escape and a click on the
 * backdrop close it, the page behind doesn't scroll, and a Dialog can open over it. For a panel the page stays usable
 * beside, use SidePanel. Mounted means open; render it conditionally and unmount it in `onClose`.
 */
export function Drawer({ title, subtitle, actions, footer, onClose, beforeClose, initialFocus, width, className, children }: {
  title: ReactNode;
  /** A quieter line under the title. */
  subtitle?: ReactNode;
  /** In the header, before Close: Buttons, an ActionMenu. */
  actions?: ReactNode;
  /** A bar along the bottom that stays in view: the drawer's buttons. */
  footer?: ReactNode;
  onClose: () => void;
  /** Asked before Close, Escape or a click outside closes it; return false (or a promise of it) to stay open. */
  beforeClose?: BeforeClose;
  /** What gets the focus when it opens: a field's `name` or `id`, or a ref. Default: the first control. */
  initialFocus?: InitialFocus;
  /** In px (default 520, `--drawer-width`). Never wider than the screen. */
  width?: number;
  className?: string;
  children: ReactNode;
}) {
  const m = useMessages();
  const id = useId();
  return (
    <Modal part="drawer" onClose={onClose} beforeClose={beforeClose} initialFocus={initialFocus} className={cx('pv-drawer', className)} viewportClassName="pv-drawer-viewport"
      style={width === undefined ? undefined : { '--drawer-width': `${width}px` } as CSSProperties}
      labelledBy={`${id}-t`} describedBy={subtitle != null ? `${id}-s` : undefined}>
      {(close) => (
        <>
          <div className="pv-drawer-head" data-part="head">
            <div className="pv-drawer-lead">
              <h2 id={`${id}-t`}>{title}</h2>
              {subtitle != null && <p id={`${id}-s`} data-part="subtitle">{subtitle}</p>}
            </div>
            {actions}
            <IconButton label={m.closeEsc} onClick={close} data-close><IX size={16} /></IconButton>
          </div>
          <div className="pv-drawer-body" data-part="body">{children}</div>
          {footer && <div className="pv-drawer-foot" data-part="footer">{footer}</div>}
        </>
      )}
    </Modal>
  );
}
