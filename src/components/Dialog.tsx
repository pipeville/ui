import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Modal, type BeforeClose, type InitialFocus } from '../internal/Modal.js';
import { cx, useMessages } from '../ui-context.js';
import { Button } from './Button.js';
import { ErrorAlert } from './feedback.js';
import { Field } from './form.js';

/**
 * Modal dialog on Base UI: portal, focus trap (focus returns where it was), Escape and backdrop click close,
 * page scroll lock, inert background. Mounted means open; render it conditionally and unmount it in `onClose`.
 */
export function Dialog({ title, description, children, footer, onClose, beforeClose, initialFocus, wide, labelledBy, className }: {
  title: ReactNode; description?: ReactNode; children?: ReactNode; footer?: ReactNode; onClose: () => void; wide?: boolean; labelledBy?: string;
  /** Asked before Escape or a click outside closes it; return false (or a promise of it) to stay open. */
  beforeClose?: BeforeClose;
  /** What gets the focus when it opens: a field's `name` or `id`, or a ref. Default: the first control. */
  initialFocus?: InitialFocus;
  /** Extra classes on the dialog panel (the popup, not the backdrop). */
  className?: string;
}) {
  const tid = useId();
  const did = useId();
  return (
    <Modal part="dialog" onClose={onClose} beforeClose={beforeClose} initialFocus={initialFocus} className={cx(wide && 'pv-wide', className)} labelledBy={labelledBy ?? tid} describedBy={description ? did : undefined}>
      <div className="pv-dialog-head" data-part="head">
        <h2 id={tid}>{title}</h2>
        {description && <p className="pv-dialog-desc" id={did}>{description}</p>}
      </div>
      {children && <div className="pv-dialog-body" data-part="body">{children}</div>}
      {footer && <div className="pv-dialog-foot" data-part="footer">{footer}</div>}
    </Modal>
  );
}
/** Confirm dialog with optional password re-auth. `onConfirm` may throw; its error shows inline. */
export function ConfirmDialog({ title, description, confirmLabel, cancelLabel, danger, password, passwordLabel, onConfirm, onClose, className, children }: {
  title: ReactNode; description?: ReactNode; confirmLabel: string; cancelLabel?: string; danger?: boolean; password?: boolean; passwordLabel?: ReactNode;
  onConfirm: (password: string) => Promise<void> | void; onClose: () => void; className?: string; children?: ReactNode;
}) {
  const m = useMessages();
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>(null);
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true); setErr(null);
    try { await onConfirm(pw); onClose(); } catch (x) { setErr(x); setBusy(false); }
  };
  return (
    <Dialog title={title} description={description} onClose={onClose} className={className}
      footer={<>
        <Button variant="secondary" onClick={onClose} data-close>{cancelLabel ?? m.cancel}</Button>
        <Button variant={danger ? 'danger' : 'primary'} busy={busy} onClick={() => submit()} disabled={password && !pw}>{confirmLabel}</Button>
      </>}>
      {children}
      {password && (
        <form onSubmit={submit} className="pv-contents">
          <Field label={passwordLabel ?? m.confirmPassword} type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        </form>
      )}
      <ErrorAlert error={err} />
    </Dialog>
  );
}
