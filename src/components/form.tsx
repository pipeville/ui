import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cx } from '../provider';

export type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Rendered on the label row, right-aligned (e.g. a "Forgot password?" link). */
  aside?: ReactNode;
  /** Extra classes for the <input>, e.g. 'md', 'sm' or 'mono'. */
  inputClass?: string;
  /**
   * Renders another control in place of the <input> (Select, Textarea, CodeInput…). Spread the props it
   * gets onto that control so the label, hint and error stay wired to it.
   */
  control?: (props: FieldControlProps) => ReactNode;
};

/** What Field hands its `control`: the id the label points at, plus the aria wiring for hint and error. */
export interface FieldControlProps { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }

/** Labelled text input with hint and error wiring (aria-describedby, aria-invalid). */
export function Field({ label, hint, error, aside, id, inputClass, control, ...rest }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  const hid = hint ? `${fid}-hint` : undefined;
  const eid = error ? `${fid}-err` : undefined;
  const describedBy = [eid, hid].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <div className="field-row">
        <label className="lbl" htmlFor={fid}>{label}</label>
        {aside}
      </div>
      {control
        ? control({ id: fid, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })
        : <input id={fid} className={cx('in', inputClass)} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />}
      {error && <span id={eid} className="field-error">{error}</span>}
      {hint && <span id={hid} className="hint">{hint}</span>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span className="track" aria-hidden="true" />
      <span className="thumb" aria-hidden="true" />
    </label>
  );
}

export function Checkbox({ children, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { children: ReactNode }) {
  return (
    <label className={cx('check', className)}>
      <input type="checkbox" {...rest} />
      {children}
    </label>
  );
}

/** A group of controls under one label: the legend names them all (digit boxes, a radio group, related switches). */
export function Fieldset({ legend, hint, className, children }: { legend: ReactNode; hint?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <fieldset className={cx('fieldset', className)}>
      <legend>{legend}</legend>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </fieldset>
  );
}

/**
 * The filter box of a list: a small search input with a visually hidden label. In a Toolbar it sits
 * at the right end. `onChange` gets the text.
 */
export function SearchInput({ label, value, onChange, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'> & {
  /** Accessible name (not shown). */
  label: string; value: string; onChange: (value: string) => void;
}) {
  return (
    <label className={cx('search', className)}>
      <span className="sr-only">{label}</span>
      <input className="in sm" type="search" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </label>
  );
}

export interface SelectOption<T extends string> { value: T; label: ReactNode; disabled?: boolean }

/**
 * A native select in the kit's input style. Give `options`, or <option> children. `label` puts a short
 * muted label in front of it on the same line (for toolbars); in a form, label it like any input.
 */
export function Select<T extends string>({ options, value, onChange, label, size, className, children, ...rest }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value' | 'size'> & {
  options?: SelectOption<T>[]; value: T; onChange: (value: T) => void;
  label?: ReactNode; size?: 'sm' | 'md';
}) {
  const select = (
    <select className={cx('in', size, label ? 'w-auto' : undefined, className)} value={value} onChange={(e) => onChange(e.target.value as T)} {...rest}>
      {options ? options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>) : children}
    </select>
  );
  if (!label) return select;
  return <label className="select-inline">{label}{select}</label>;
}

/** Multi-line text input in the kit's input style. `mono` for keys, JSON and other machine text. */
export function Textarea({ mono, invalid, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean; invalid?: boolean }) {
  return <textarea className={cx('in', mono && 'mono', className)} aria-invalid={invalid || undefined} {...rest} />;
}
