import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import { ErrorAlert } from './feedback';
import { Field } from './form';

/** Modal dialog: portal, focus trap, Escape and backdrop click close, body scroll lock. */
export function Dialog({ title, description, children, footer, onClose, wide, labelledBy }: {
  title: ReactNode; description?: ReactNode; children?: ReactNode; footer?: ReactNode; onClose: () => void; wide?: boolean; labelledBy?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tid = useId();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const first = el?.querySelector<HTMLElement>('input, select, textarea, button:not([data-close])');
    (first ?? el)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current(); }
      if (e.key === 'Tab' && el) {
        const f = Array.from(el.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex="0"]'));
        if (!f.length) return;
        const a = f[0], b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
        else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus?.(); };
  }, []);
  return createPortal(
    <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`dialog${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy ?? tid} ref={ref} tabIndex={-1}>
        <div className="dialog-head">
          <h2 id={tid}>{title}</h2>
          {description && <p className="mut" style={{ fontSize: 14, lineHeight: 1.5 }}>{description}</p>}
        </div>
        {children && <div className="dialog-body">{children}</div>}
        {footer && <div className="dialog-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/** Confirm dialog with optional password re-auth. `onConfirm` may throw; its error shows inline. */
export function ConfirmDialog({ title, description, confirmLabel, cancelLabel = 'Cancel', danger, password, passwordLabel = 'Confirm with your password', onConfirm, onClose, children }: {
  title: ReactNode; description?: ReactNode; confirmLabel: string; cancelLabel?: string; danger?: boolean; password?: boolean; passwordLabel?: ReactNode;
  onConfirm: (password: string) => Promise<void> | void; onClose: () => void; children?: ReactNode;
}) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>(null);
  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true); setErr(null);
    try { await onConfirm(pw); onClose(); } catch (x) { setErr(x); setBusy(false); }
  };
  return (
    <Dialog title={title} description={description} onClose={onClose}
      footer={<>
        <Button variant="secondary" onClick={onClose} data-close>{cancelLabel}</Button>
        <Button variant={danger ? 'danger' : 'primary'} busy={busy} onClick={() => submit()} disabled={password && !pw}>{confirmLabel}</Button>
      </>}>
      {children}
      {password && (
        <form onSubmit={submit} style={{ display: 'contents' }}>
          <Field label={passwordLabel} type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        </form>
      )}
      <ErrorAlert error={err} />
    </Dialog>
  );
}
