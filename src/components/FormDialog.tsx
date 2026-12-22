import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { BeforeClose, InitialFocus } from '../internal/Modal.js';
import { useMessages, useUI } from '../ui-context.js';
import { Button } from './Button.js';
import { Dialog } from './Dialog.js';
import { Alert, ErrorAlert } from './feedback.js';
import { Stack, type Gap } from './layout.js';

/** What FormDialog hands its fields. */
export interface FormDialogState {
  /** The message for a field after a refused submit (from UIProvider `fieldErrors`): `<Field error={fieldError('name')} />`. */
  fieldError: (name: string) => string | undefined;
  /** What the last submit threw. */
  error: unknown;
  busy: boolean;
}

/**
 * A dialog with a form: its fields, Cancel and a submit button that Enter presses too. `onSubmit` saves; while it runs
 * the button is busy and the dialog stays open, then it closes. What it throws shows above the buttons, or under the
 * fields it is about when UIProvider has `fieldErrors`. Mounted means open, as with Dialog.
 */
export function FormDialog({ title, description, submitLabel, cancelLabel, onSubmit, onClose, beforeClose, canSubmit = true, note, initialFocus, danger, wide, gap = 16, noValidate, className, children }: {
  title: ReactNode;
  description?: ReactNode;
  submitLabel: ReactNode;
  cancelLabel?: ReactNode;
  /** Saves the form. Throw to show an error; return false (or a promise of it) to stay open without one. */
  onSubmit: () => unknown;
  onClose: () => void;
  /** Asked before Escape or a click outside closes it; return false (or a promise of it) to stay open: unsaved changes. */
  beforeClose?: BeforeClose;
  /** False turns the submit button off. */
  canSubmit?: boolean;
  /** Beside the buttons: what submitting does ("Sends 3 emails"), a link to help, a second action. */
  note?: ReactNode;
  /** The field that gets the focus when it opens: its `name` or `id`, or a ref. Default: the first control. */
  initialFocus?: InitialFocus;
  /** A red submit button. */
  danger?: boolean;
  wide?: boolean;
  /** Space between the fields in px. */
  gap?: Gap;
  /** Skips the browser's own checks (`required`, `type="email"`), when the server's answer covers them. */
  noValidate?: boolean;
  /** Extra classes on the dialog panel. */
  className?: string;
  /** The fields, or a function that gets the state of the form. */
  children: ReactNode | ((form: FormDialogState) => ReactNode);
}) {
  const m = useMessages();
  const { fieldErrors } = useUI();
  const id = useId();
  const form = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  // To the first field that was refused, so it can be corrected right away.
  useEffect(() => { if (error) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [error]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // A form in a popup over this one bubbles its submit here through React.
    if (e.target !== e.currentTarget || busy || !canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      if ((await onSubmit()) !== false) onClose();
    } catch (x) {
      setError(x);
    } finally {
      setBusy(false);
    }
  };

  const byField = (error ? fieldErrors?.(error) : null) ?? {};
  const shown = new Set<string>();
  const fieldError = (name: string) => { shown.add(name); return Object.hasOwn(byField, name) ? byField[name] : undefined; };
  const fields = typeof children === 'function' ? children({ fieldError, error, busy }) : children;
  // A refused field that this form doesn't show must not vanish: it goes in the alert.
  const names = Object.keys(byField);
  const rest = names.filter((name) => !shown.has(name));
  const buttons = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={busy} data-close>{cancelLabel ?? m.cancel}</Button>
      <Button type="submit" form={id} variant={danger ? 'danger' : 'primary'} busy={busy} disabled={!canSubmit}>{submitLabel}</Button>
    </>
  );
  return (
    <Dialog title={title} description={description} wide={wide} className={className} onClose={onClose} beforeClose={() => (busy ? false : beforeClose?.())} initialFocus={initialFocus}
      footer={note == null ? buttons : <>
        <div className="pv-dialog-note" data-part="note">{note}</div>
        <div className="pv-dialog-buttons">{buttons}</div>
      </>}>
      <Stack as="form" ref={form} id={id} gap={gap} noValidate={noValidate} onSubmit={submit} data-pv="form-dialog">{fields}</Stack>
      {names.length === 0 ? <ErrorAlert error={error} /> : rest.length > 0 && <Alert>{rest.length === 1 ? byField[rest[0]!] : <ul className="pv-alert-list">{rest.map((name) => <li key={name}>{byField[name]}</li>)}</ul>}</Alert>}
    </Dialog>
  );
}
