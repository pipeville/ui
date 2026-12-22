import { type ComponentPropsWithRef, createContext, type CSSProperties, type ReactNode, type Ref, useContext, useEffect, useId, useRef } from 'react';
import { ISearch } from '../icons.js';
import { useMergedRefs, type RootProps } from '../internal/props.js';
import { useStoredFlag } from '../internal/storage.js';
import { cx } from '../ui-context.js';
import { InfoHint } from './InfoHint.js';

/** What every field shares, whatever control it holds: the texts around it, and `className` on its outer box. */
export interface FieldShellProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Rendered on the label row, right-aligned (e.g. a "Forgot password?" link). */
  aside?: ReactNode;
  /** An explanation behind an ⓘ button after the label (InfoHint). */
  info?: ReactNode;
  /** Extra classes on the field's outer box (the label, the control and the texts under it). */
  className?: string;
  id?: string;
}

export type FieldProps = Omit<ComponentPropsWithRef<'input'>, keyof FieldShellProps | 'size'> & FieldShellProps & {
  /** sm: 34px, for dense forms and side panels. */
  size?: 'sm' | 'md';
  /** Monospaced value: codes, keys, account numbers. */
  mono?: boolean;
  /** Extra classes for the <input>. For its size and font use `size` and `mono`. */
  inputClass?: string;
  /**
   * Renders another control in place of the <input> (Select, Textarea, CodeInput…). Spread the props it
   * gets onto that control so the label, hint and error stay wired to it.
   */
  control?: (props: FieldControlProps) => ReactNode;
};

/** What Field hands its `control`: the id the label points at, plus the aria wiring for hint and error. */
export interface FieldControlProps { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }

/** Whether a Field sits directly in a FormGrid, which lines its label and control up with its neighbours'. */
const GridContext = createContext(false);

/**
 * Labelled text input with hint and error wiring (aria-describedby, aria-invalid). For other controls there are
 * SelectField, TextareaField, ComboboxField, DateField and NumberField, or `control` for anything else.
 */
export function Field({ label, hint, error, aside, info, id, className, size, mono, inputClass, control, ...rest }: FieldProps) {
  const auto = useId();
  const inGrid = useContext(GridContext);
  const fid = id ?? auto;
  const hid = hint ? `${fid}-hint` : undefined;
  const eid = error ? `${fid}-err` : undefined;
  const describedBy = [eid, hid].filter(Boolean).join(' ') || undefined;
  const main = (
    <>
      {control
        ? control({ id: fid, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })
        : <input id={fid} className={cx('pv-in', size && `pv-${size}`, mono && 'pv-mono', inputClass)} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />}
      {error && <span id={eid} className="pv-field-error">{error}</span>}
      {hint && <span id={hid} className="pv-hint">{hint}</span>}
    </>
  );
  return (
    <div className={cx('pv-field', className)} data-pv="field">
      <div className="pv-field-row">
        <label className="pv-lbl" htmlFor={fid}>{label}</label>
        {info && <InfoHint about={typeof label === 'string' ? label : undefined} className="pv-field-info">{info}</InfoHint>}
        {aside}
      </div>
      {inGrid ? <GridContext.Provider value={false}><div className="pv-field-main">{main}</div></GridContext.Provider> : main}
    </div>
  );
}

/** @internal Parts a field component's props into what Field takes and what its control takes. */
export function splitField<P extends FieldShellProps>(props: P): [FieldShellProps, Omit<P, keyof FieldShellProps>] {
  const { label, hint, error, aside, info, className, id, ...control } = props;
  return [{ label, hint, error, aside, info, className, id }, control];
}

/** A Field around a Select: its label, hint and error, and Select's `options`, `value` and `onChange`. */
export function SelectField<T extends string>(props: FieldShellProps & Omit<SelectProps<T>, keyof FieldShellProps>) {
  const [field, select] = splitField(props);
  return <Field {...field} control={(wiring) => <Select {...(select as unknown as SelectProps<T>)} {...wiring} />} />;
}

/** A Field around a Textarea. */
export function TextareaField(props: FieldShellProps & Omit<ComponentPropsWithRef<typeof Textarea>, keyof FieldShellProps>) {
  const [field, area] = splitField(props);
  return <Field {...field} control={(wiring) => <Textarea {...area} {...wiring} />} />;
}

type FormGridOwn = {
  /** The narrowest a column may get in px before the fields wrap (default 180). */
  minWidth?: number;
  children: ReactNode;
};
function FormGridRoot({ minWidth = 180, className, style, children, ...rest }: FormGridOwn & RootProps<'div', FormGridOwn>) {
  return (
    <div {...rest} className={cx('pv-form-grid', className)} data-pv="form-grid" style={{ '--form-grid-min': `${minWidth}px`, ...style } as CSSProperties}>
      <GridContext.Provider value>{children}</GridContext.Provider>
    </div>
  );
}
function FormGridFull({ className, children, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={cx('pv-form-grid-full', className)}><GridContext.Provider value={false}>{children}</GridContext.Provider></div>;
}
/**
 * Fields side by side, as many columns as fit. In each row the labels line up with each other and the controls with
 * each other, also when one label takes two lines or one field has a hint. `<FormGrid.Full>` spans the whole row.
 */
export const FormGrid = /* @__PURE__ */ Object.assign(FormGridRoot, { Full: FormGridFull });

type SwitchOwn = { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean };
/** An on/off switch. Like the other form controls, `className` goes on the outer label and the other props (and `ref`) on the input. */
export function Switch({ checked, onChange, label, disabled, className, ...rest }: SwitchOwn & Omit<ComponentPropsWithRef<'input'>, keyof SwitchOwn | 'type'>) {
  return (
    <label className={cx('pv-switch', className)}>
      <input {...rest} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span className="pv-track" aria-hidden="true" />
      <span className="pv-thumb" aria-hidden="true" />
    </label>
  );
}

/** A checkbox with its label. Like Switch, `className` goes on the outer label and the other props (and `ref`) on the input. */
export function Checkbox({ children, description, hideLabel, indeterminate, className, ref, ...rest }: Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  children: ReactNode;
  /** Muted line under the label that explains the option. */
  description?: ReactNode;
  /** Keeps the label for screen readers only: a checkbox in a table cell, where the column says what it is. */
  hideLabel?: boolean;
  /** Shows the mixed state: some of what it stands for is on. */
  indeterminate?: boolean;
}) {
  const box = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(box, ref);
  useEffect(() => { if (box.current) box.current.indeterminate = !!indeterminate; });
  return (
    <label className={cx('pv-check', className)}>
      <input type="checkbox" {...rest} ref={refs} />
      {hideLabel ? <span className="pv-sr-only">{children}</span> : description ? <span>{children} <span className="pv-mut pv-block">{description}</span></span> : children}
    </label>
  );
}

/**
 * Collapsed extra content behind a muted summary line ("Advanced", "Raw JSON"). Native <details>, so it works
 * without JS. `remember` keeps it open or closed across visits under that key; `onToggle` reports changes. With
 * `onOpenChange` it is controlled: it shows `open` and only asks for changes.
 */
export function Disclosure({ summary, badge, open, onOpenChange, remember, onToggle, className, children }: {
  summary: ReactNode;
  /** After the summary while it is folded: what is inside at a glance (a count, a Pill). */
  badge?: ReactNode;
  /** Open at first (or, with remember, until the person toggles it). With `onOpenChange`, whether it is open now. */
  open?: boolean;
  /** Makes it controlled: called with the state the person asks for; pass it back as `open`. */
  onOpenChange?: (open: boolean) => void;
  /** A key to keep the open state under in localStorage, e.g. "event-raw-json". */
  remember?: string;
  onToggle?: (open: boolean) => void;
  className?: string; children: ReactNode;
}) {
  const [isOpen, setOpen] = useStoredFlag(remember ? `pv-disclosure:${remember}` : undefined, !!open);
  const shown = onOpenChange ? !!open : remember ? isOpen : open;
  return (
    <details className={cx('pv-disclosure', className)} open={shown}
      onToggle={(e) => {
        const next = e.currentTarget.open;
        if (onOpenChange) {
          // The browser opened it by itself (find in page): ask for that state, and show ours until it comes back.
          if (next !== shown) { e.currentTarget.open = !!shown; onOpenChange(next); }
        } else if (remember && next !== isOpen) setOpen(next);
        onToggle?.(next);
      }}>
      {/* Enter and Space on a summary arrive as clicks. */}
      <summary onClick={onOpenChange ? (e) => { e.preventDefault(); onOpenChange(!shown); } : undefined}>
        {summary}{badge != null && <> <span className="pv-disclosure-badge">{badge}</span></>}
      </summary>
      <div className="pv-disclosure-body">{children}</div>
    </details>
  );
}

type FieldsetOwn = { legend: ReactNode; hint?: ReactNode; className?: string; children: ReactNode };
/** A group of controls under one label: the legend names them all (digit boxes, a radio group, related switches). */
export function Fieldset({ legend, hint, className, children, ...rest }: FieldsetOwn & RootProps<'fieldset', FieldsetOwn>) {
  return (
    <fieldset {...rest} className={cx('pv-fieldset', className)}>
      <legend>{legend}</legend>
      {children}
      {hint && <span className="pv-hint">{hint}</span>}
    </fieldset>
  );
}

/**
 * The filter box of a list: a small search input with a visually hidden label. In a Toolbar it sits
 * at the right end. `onChange` gets the text. `shortcut` shows a key hint inside it while it's empty
 * (`<Kbd>/</Kbd>`); wire the key itself with useHotkey and `ref`. `icon` puts a magnifier in front.
 */
export function SearchInput({ label, value, onChange, shortcut, icon, className, ...rest }: Omit<ComponentPropsWithRef<'input'>, 'onChange' | 'value' | 'type'> & {
  /** Accessible name (not shown). */
  label: string; value: string; onChange: (value: string) => void;
  shortcut?: ReactNode;
  /** A search icon inside the box, on the left. */
  icon?: boolean;
  ref?: Ref<HTMLInputElement>;
}) {
  return (
    <label className={cx('pv-search', icon ? 'pv-search-icon' : undefined, shortcut ? 'pv-search-hinted' : undefined, className)}>
      <span className="pv-sr-only">{label}</span>
      {icon && <ISearch size={15} aria-hidden="true" />}
      <input className="pv-in pv-sm" type="search" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      {shortcut && !value && <span className="pv-search-hint" aria-hidden="true">{shortcut}</span>}
    </label>
  );
}

export interface SelectOption<T extends string> { value: T; label: ReactNode; disabled?: boolean }

/** `field`: the bordered box of a form. `cell`: borderless until hovered or focused, for editing inside a table cell. */
export type InputVariant = 'field' | 'cell';
/** @internal */
export const inputClasses = (size?: 'sm' | 'md', variant?: InputVariant) => cx(size && `pv-${size}`, variant === 'cell' && 'pv-in-cell');

export type SelectProps<T extends string> = Omit<ComponentPropsWithRef<'select'>, 'onChange' | 'value' | 'size'> & {
  options?: SelectOption<T>[]; value: T; onChange: (value: T) => void;
  label?: ReactNode; size?: 'sm' | 'md';
  variant?: InputVariant;
};

/**
 * A native select in the kit's input style. Give `options`, or <option> children. `label` puts a short
 * muted label in front of it on the same line (for toolbars); in a form, label it like any input.
 */
export function Select<T extends string>({ options, value, onChange, label, size, variant, className, children, ...rest }: SelectProps<T>) {
  const select = (
    <select className={cx('pv-in', inputClasses(size, variant), label ? 'pv-w-auto' : undefined, className)} value={value} onChange={(e) => onChange(e.target.value as T)} {...rest}>
      {options ? options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>) : children}
    </select>
  );
  if (!label) return select;
  return <label className="pv-select-inline">{label}{select}</label>;
}

/**
 * A bare text input in the kit's style, for a Field `control` that adds something under the input (a strength
 * meter) or an input outside a form row. Most inputs should be a Field.
 */
export function Input({ size, variant, mono, invalid, className, ...rest }: Omit<ComponentPropsWithRef<'input'>, 'size'> & { size?: 'sm' | 'md'; variant?: InputVariant; mono?: boolean; invalid?: boolean }) {
  return <input className={cx('pv-in', inputClasses(size, variant), mono && 'pv-mono', className)} aria-invalid={invalid || rest['aria-invalid'] || undefined} {...rest} />;
}

/** Multi-line text input in the kit's input style. `mono` for keys, JSON and other machine text. */
export function Textarea({ mono, invalid, className, ...rest }: ComponentPropsWithRef<'textarea'> & { mono?: boolean; invalid?: boolean }) {
  return <textarea className={cx('pv-in', mono && 'pv-mono', className)} aria-invalid={invalid || undefined} {...rest} />;
}
