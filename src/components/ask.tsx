import { useState, type ReactNode } from 'react';
import { ask } from '../internal/ask-host.js';
import { ConfirmDialog } from './Dialog.js';
import { FormDialog } from './FormDialog.js';
import { Field, TextareaField } from './form.js';

/** Opens a dialog and settles once, with what it was closed with first. */
function open<T>(name: string, cancelled: T, draw: (answer: (value: T) => void, close: () => void) => ReactNode): Promise<T> {
  return new Promise((resolve, reject) => {
    const asked = ask((close) => draw(resolve, () => { resolve(cancelled); close(); }), () => resolve(cancelled));
    if (!asked) reject(new Error(`${name} needs a UIProvider on the page`));
  });
}

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  /** What the button does: "Delete invoice". */
  confirmLabel: string;
  cancelLabel?: string;
  /** A red button. */
  danger?: boolean;
  /** Runs before the dialog closes: the button is busy meanwhile, and what it throws shows in the dialog. */
  onConfirm?: () => Promise<void> | void;
  /** Under the description. */
  children?: ReactNode;
}
/**
 * Asks a yes or no question from any code, also outside React: `if (await confirmDialog({ … })) remove()`. False when
 * it is cancelled or closed. UIProvider draws it, over the dialog that is open if there is one.
 */
export function confirmDialog({ onConfirm, ...dialog }: ConfirmOptions): Promise<boolean> {
  return open('confirmDialog', false, (answer, close) => (
    <ConfirmDialog {...dialog} onClose={close} onConfirm={async () => { await onConfirm?.(); answer(true); }} />
  ));
}

export interface PromptOptions {
  title: ReactNode;
  description?: ReactNode;
  /** The field's label. */
  label: ReactNode;
  hint?: ReactNode;
  defaultValue?: string;
  placeholder?: string;
  /** What the button does: "Rename". */
  submitLabel: ReactNode;
  cancelLabel?: ReactNode;
  type?: 'text' | 'email' | 'url' | 'tel';
  /** A field of several lines. */
  multiline?: boolean;
  /** Takes an empty answer too. */
  optional?: boolean;
  /** What is wrong with the text, shown under the field; nothing when it is fine. */
  validate?: (value: string) => string | null | undefined;
  /** Runs before the dialog closes: the button is busy meanwhile, and what it throws shows in the dialog. */
  onSubmit?: (value: string) => Promise<void> | void;
}
/** Asks for one text from any code: `const name = await promptDialog({ … })`. Null when it is cancelled or closed. For more fields, use FormDialog. */
export function promptDialog(options: PromptOptions): Promise<string | null> {
  return open<string | null>('promptDialog', null, (answer, close) => <PromptDialog {...options} answer={answer} onClose={close} />);
}

function PromptDialog({ title, description, label, hint, defaultValue = '', placeholder, submitLabel, cancelLabel, type, multiline, optional, validate, onSubmit, answer, onClose }: PromptOptions & { answer: (value: string) => void; onClose: () => void }) {
  const [value, setValue] = useState(defaultValue);
  const [problem, setProblem] = useState<string | null>(null);
  const field = { label, hint, placeholder, value, name: 'value', error: problem };
  const change = (next: string) => { setValue(next); setProblem(null); };
  return (
    <FormDialog title={title} description={description} submitLabel={submitLabel} cancelLabel={cancelLabel} canSubmit={optional || !!value.trim()} onClose={onClose}
      onSubmit={async () => {
        const wrong = validate?.(value);
        if (wrong) { setProblem(wrong); return false; }
        await onSubmit?.(value);
        answer(value);
      }}>
      {multiline
        ? <TextareaField {...field} grow rows={3} maxRows={12} onChange={(e) => change(e.target.value)} />
        : <Field {...field} type={type} autoComplete="off" onFocus={(e) => e.currentTarget.select()} onChange={(e) => change(e.target.value)} />}
    </FormDialog>
  );
}
