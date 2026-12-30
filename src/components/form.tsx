import { type ComponentPropsWithRef, createContext, type CSSProperties, type ReactNode, type Ref, useContext, useEffect, useId, useLayoutEffect, useRef } from 'react';
import { ISearch } from '../icons.js';
import { useMergedRefs, type RootProps } from '../internal/props.js';
import { useStoredFlag } from '../internal/storage.js';
import { cx, useMessages } from '../ui-context.js';
import { CopyButton } from './Button.js';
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

/** What sits inside an input's box, before and after the text. */
export interface InputAddons {
  /** Inside the box before the text: "https://", an icon, a Button or Select that belongs to the value. */
  start?: ReactNode;
  /** Inside the box after the text: a unit, an IconButton, a CopyButton. */
  end?: ReactNode;
}

/** @internal An input in one box with its add-ons; the box takes the border and the focus ring. */
function withAddons(input: ReactNode, { start, end }: InputAddons, className?: string) {
  if (start == null && end == null) return input;
  return (
    <span className={cx('pv-in-group', className)} data-pv="input-group">
      {start != null && <span className="pv-in-addon" data-part="start">{start}</span>}
      {input}
      {end != null && <span className="pv-in-addon" data-part="end">{end}</span>}
    </span>
  );
}

export type FieldProps = Omit<ComponentPropsWithRef<'input'>, keyof FieldShellProps | keyof InputAddons | 'size'> & FieldShellProps & InputAddons & {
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
export function Field({ label, hint, error, aside, info, id, className, size, mono, inputClass, start, end, control, ...rest }: FieldProps) {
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
        : withAddons(<input id={fid} className={cx('pv-in', size && `pv-${size}`, mono && 'pv-mono', inputClass)} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />, { start, end })}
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

type SwitchOwn = {
  checked: boolean; onChange: (v: boolean) => void;
  /** Accessible name (not shown). Leave it out only when a <label> points at the switch; SwitchField has a visible one. */
  label?: string;
  disabled?: boolean;
};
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

type SwitchFieldOwn = Omit<FieldShellProps, 'aside'> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** `start`: the switch in front of its label, in a form. `end`: at the far end of the row, in a list of settings. */
  side?: 'start' | 'end';
  disabled?: boolean;
};
/** A switch with a visible label and a line on what it does; a click on the label turns it too. `className` goes on the outer box, the other props and `ref` on the input. */
export function SwitchField({ label, hint, error, info, checked, onChange, side = 'start', disabled, id, className, ...rest }: SwitchFieldOwn & Omit<ComponentPropsWithRef<'input'>, keyof SwitchFieldOwn | 'type'>) {
  const auto = useId();
  const fid = id ?? auto;
  const describedBy = [error && `${fid}-err`, hint && `${fid}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cx('pv-switch-field', className)} data-pv="switch-field" data-side={side}>
      <Switch {...rest} id={fid} checked={checked} onChange={onChange} disabled={disabled} aria-describedby={describedBy} aria-invalid={error ? true : undefined} />
      <div className="pv-switch-field-text">
        <span className="pv-switch-field-row">
          <label htmlFor={fid}>{label}</label>
          {info && <InfoHint about={typeof label === 'string' ? label : undefined}>{info}</InfoHint>}
        </span>
        {hint && <span id={`${fid}-hint`} className="pv-hint">{hint}</span>}
        {error && <span id={`${fid}-err`} className="pv-field-error">{error}</span>}
      </div>
    </div>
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
 * meter) or an input outside a form row. Most inputs should be a Field. `start` and `end` go inside its box; then
 * `className` goes on the box.
 */
export function Input({ size, variant, mono, invalid, start, end, className, ...rest }: Omit<ComponentPropsWithRef<'input'>, 'size' | keyof InputAddons> & InputAddons & { size?: 'sm' | 'md'; variant?: InputVariant; mono?: boolean; invalid?: boolean }) {
  const boxed = start != null || end != null;
  return withAddons(
    <input className={cx('pv-in', inputClasses(size, variant), mono && 'pv-mono', !boxed && className)} aria-invalid={invalid || rest['aria-invalid'] || undefined} {...rest} />,
    { start, end }, className,
  );
}

type CopyFieldOwn = FieldShellProps & {
  value: string;
  size?: 'sm' | 'md';
  /** Default true: keys, addresses and codes. */
  mono?: boolean;
  /** Accessible name of the copy button. Default: "Copy" and the label. */
  copyLabel?: string;
};
/** A value to take elsewhere (a key, an address, a token): a labelled read-only field with a copy button in it. A click selects it all. */
export function CopyField({ value, copyLabel, mono = true, onFocus, ...rest }: CopyFieldOwn & Omit<ComponentPropsWithRef<'input'>, keyof CopyFieldOwn | 'readOnly' | 'onChange' | 'type'>) {
  const m = useMessages();
  return (
    <Field {...rest} value={value} mono={mono} readOnly onFocus={(e) => { e.currentTarget.select(); onFocus?.(e); }}
      end={<CopyButton iconOnly value={value} ariaLabel={copyLabel ?? (typeof rest.label === 'string' ? m.copyItem(rest.label) : undefined)} />} />
  );
}

/**
 * Multi-line text input in the kit's input style. `mono` for keys, JSON and other machine text. `grow` makes it as high
 * as its text, from `rows` up to `maxRows`; then it scrolls.
 */
export function Textarea({ mono, invalid, grow, maxRows, rows, className, style, onInput, ref, ...rest }: ComponentPropsWithRef<'textarea'> & { mono?: boolean; invalid?: boolean; grow?: boolean; maxRows?: number }) {
  const own = useRef<HTMLTextAreaElement>(null);
  const refs = useMergedRefs<HTMLTextAreaElement>(own, ref);
  useLayoutEffect(() => { if (grow && own.current) fitText(own.current); }, [grow, maxRows, rest.value]);
  const sizes = grow ? { '--textarea-rows': rows, '--textarea-max-rows': maxRows, ...style } as CSSProperties : style;
  return (
    <textarea className={cx('pv-in', mono && 'pv-mono', grow && 'pv-in-grow', className)} aria-invalid={invalid || undefined} {...rest} ref={refs} rows={rows} style={sizes}
      onInput={(e) => { if (grow) fitText(e.currentTarget); onInput?.(e); }} />
  );
}
/** `field-sizing: content` for the browsers without it. */
function fitText(el: HTMLTextAreaElement) {
  if (typeof CSS === 'undefined' || !CSS.supports || CSS.supports('field-sizing', 'content')) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}
