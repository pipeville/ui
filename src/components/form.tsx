import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { ISearch } from '../icons.js';
import { cx } from '../provider.js';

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

export function Checkbox({ children, description, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  children: ReactNode;
  /** Muted line under the label that explains the option. */
  description?: ReactNode;
}) {
  return (
    <label className={cx('check', className)}>
      <input type="checkbox" {...rest} />
      {description ? <span>{children} <span className="mut block">{description}</span></span> : children}
    </label>
  );
}

/** Reads and keeps a Disclosure's open state in localStorage (missing or blocked storage just forgets). */
function useRemembered(key: string | undefined, initial: boolean) {
  const [open, setOpen] = useState(() => {
    if (!key) return initial;
    try { const v = localStorage.getItem(`pv-disclosure:${key}`); return v == null ? initial : v === '1'; } catch { return initial; }
  });
  const set = (next: boolean) => {
    setOpen(next);
    if (key) try { localStorage.setItem(`pv-disclosure:${key}`, next ? '1' : '0'); } catch { /* storage blocked */ }
  };
  return [open, set] as const;
}

/**
 * Collapsed extra content behind a muted summary line ("Advanced", "Raw JSON"). Native <details>, so it works
 * without JS. `remember` keeps it open or closed across visits under that key; `onToggle` reports changes.
 */
export function Disclosure({ summary, open, remember, onToggle, className, children }: {
  summary: ReactNode;
  /** Open at first (or, with remember, until the person toggles it). */
  open?: boolean;
  /** A key to keep the open state under in localStorage, e.g. "event-raw-json". */
  remember?: string;
  onToggle?: (open: boolean) => void;
  className?: string; children: ReactNode;
}) {
  const [isOpen, setOpen] = useRemembered(remember, !!open);
  return (
    <details className={cx('disclosure', className)} open={remember ? isOpen : open}
      onToggle={(e) => { const next = e.currentTarget.open; if (remember && next !== isOpen) setOpen(next); onToggle?.(next); }}>
      <summary>{summary}</summary>
      <div className="disclosure-body">{children}</div>
    </details>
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
 * at the right end. `onChange` gets the text. `shortcut` shows a key hint inside it while it's empty
 * (`<Kbd>/</Kbd>`); wire the key itself with useHotkey and `ref`. `icon` puts a magnifier in front.
 */
export function SearchInput({ label, value, onChange, shortcut, icon, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'> & {
  /** Accessible name (not shown). */
  label: string; value: string; onChange: (value: string) => void;
  shortcut?: ReactNode;
  /** A search icon inside the box, on the left. */
  icon?: boolean;
  ref?: Ref<HTMLInputElement>;
}) {
  return (
    <label className={cx('search', icon ? 'search-icon' : undefined, shortcut ? 'search-hinted' : undefined, className)}>
      <span className="sr-only">{label}</span>
      {icon && <ISearch size={15} aria-hidden="true" />}
      <input className="in sm" type="search" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      {shortcut && !value && <span className="search-hint" aria-hidden="true">{shortcut}</span>}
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

/**
 * A bare text input in the kit's style, for a Field `control` that adds something under the input (a strength
 * meter) or an input outside a form row. Most inputs should be a Field.
 */
export function Input({ size, mono, invalid, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & { size?: 'sm' | 'md'; mono?: boolean; invalid?: boolean }) {
  return <input className={cx('in', size, mono && 'mono', className)} aria-invalid={invalid || rest['aria-invalid'] || undefined} {...rest} />;
}

/** Multi-line text input in the kit's input style. `mono` for keys, JSON and other machine text. */
export function Textarea({ mono, invalid, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean; invalid?: boolean }) {
  return <textarea className={cx('in', mono && 'mono', className)} aria-invalid={invalid || undefined} {...rest} />;
}
