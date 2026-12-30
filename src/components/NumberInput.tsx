import { useRef, useState, type ComponentPropsWithRef, type CSSProperties } from 'react';
import { numberFormat } from '../internal/format.js';
import { useDraft, type InputProblem, type Parsed } from '../internal/draft.js';
import { useMergedRefs } from '../internal/props.js';
import { parseNumber } from '../numbers.js';
import { cx, useLocale, useMessages } from '../ui-context.js';
import { Field, inputClasses, splitField, type FieldShellProps, type InputVariant } from './form.js';

type NumberInputOwn = {
  value: number | null;
  /** Called when the person leaves the field or presses Enter, with null for an empty field. Never with a number they didn't write. */
  onChange: (value: number | null) => void;
  /**
   * Called on every keystroke with the number the text stands for so far, null while it is empty or isn't one: to turn
   * Save on. You may keep it as `value`; the text being typed stays as it is.
   */
  onType?: (value: number | null) => void;
  /** Decimal places shown, and the most that can be typed. Default: what `scale` needs, else 0. */
  decimals?: number;
  min?: number;
  max?: number;
  /** Default: only when `min` is below zero. */
  allowNegative?: boolean;
  /** `value`, `min` and `max` are whole numbers of a smaller unit: 100 for an amount kept in cents, shown as 12.34. */
  scale?: number;
  /** Text inside the field before or after the number: a currency, a unit, %. */
  prefix?: string;
  suffix?: string;
  size?: 'sm' | 'md';
  /** `cell`: borderless, for a table cell. */
  variant?: InputVariant;
  /** Accessible name when no Field labels it. */
  label?: string;
  /** How the number is written and read. Default: UIProvider's `locale`, else the browser's. */
  locale?: string;
  /** Called with the problem when the text can't be taken (it stays in the field, marked invalid), and with null once it is fixed. */
  onInvalid?: (problem: InputProblem | null) => void;
};
export type NumberInputProps = NumberInputOwn & Omit<ComponentPropsWithRef<'input'>, keyof NumberInputOwn | 'type' | 'defaultValue'>;

/**
 * A number or an amount, typed the way the app's locale writes it: grouped at rest ("1 234,50"), plain while editing.
 * Pasted amounts may carry spaces and a currency. Text that isn't a number, or could mean two, stays in the field
 * marked invalid and is never turned into 0. No arrows, and the wheel doesn't change it. `className` goes on the
 * outer box, the other props and `ref` on the input.
 */
export function NumberInput({ value, onChange, onType, scale = 1, decimals = Math.max(0, Math.ceil(Math.log10(scale))), min, max, allowNegative = min !== undefined && min < 0, prefix, suffix, size, variant,
  label, locale: ownLocale, onInvalid, className, style, ref, onFocus, onBlur, onKeyDown, ...rest }: NumberInputProps) {
  const m = useMessages();
  const locale = useLocale(ownLocale);
  const input = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(input, ref);
  const write = (v: number, useGrouping: 'always' | false) =>
    numberFormat(locale, { numberingSystem: 'latn', useGrouping, minimumFractionDigits: decimals, maximumFractionDigits: Math.max(decimals, 12) } as Intl.NumberFormatOptions).format(v / scale);
  const parse = (text: string): Parsed<number> => {
    const read = parseNumber(text, { locale, decimals, affixes: [prefix ?? '', suffix ?? ''] });
    if ('problem' in read) return { problem: { reason: read.problem, message: read.problem === 'decimals' ? m.tooManyDecimals(decimals) : m.invalidNumber } };
    const next = scale === 1 ? read.value : Math.round(read.value * scale);
    if (scale !== 1 && !Number.isSafeInteger(next)) return { problem: { reason: 'format', message: m.invalidNumber } };
    if (next < 0 && !allowNegative) return { problem: { reason: 'negative', message: m.negativeNumber } };
    if (min !== undefined && next < min) return { problem: { reason: 'min', message: m.numberTooSmall(write(min, 'always')) } };
    if (max !== undefined && next > max) return { problem: { reason: 'max', message: m.numberTooBig(write(max, 'always')) } };
    return { value: next };
  };
  const draft = useDraft<number>(input, {
    value, onChange, onType, onInvalid, parse, locked: rest.readOnly || rest.disabled,
    shown: value === null ? '' : write(value, 'always'), editing: value === null ? '' : write(value, false),
  });
  return (
    <span className={cx('pv-affix-input', className)} data-pv="number-input"
      style={{ ...(prefix ? { '--prefix-chars': prefix.length } : {}), ...(suffix ? { '--suffix-chars': suffix.length } : {}), ...style } as CSSProperties}>
      {prefix && <span className="pv-affix pv-affix-start" data-part="prefix">{prefix}</span>}
      <input autoComplete="off" aria-label={label} {...rest} {...draft.field} ref={refs} type="text" inputMode={allowNegative ? 'text' : decimals ? 'decimal' : 'numeric'}
        className={cx('pv-in pv-number', inputClasses(size, variant))} aria-invalid={draft.problem ? true : rest['aria-invalid']}
        onFocus={(e) => { draft.field.onFocus(e); onFocus?.(e); }}
        onBlur={(e) => { draft.field.onBlur(); onBlur?.(e); }}
        onKeyDown={(e) => { onKeyDown?.(e); if (!e.defaultPrevented) draft.field.onKeyDown(e); }} />
      {suffix && <span className="pv-affix pv-affix-end" data-part="suffix">{suffix}</span>}
    </span>
  );
}

/** @internal A field whose control explains its own invalid text: the problem shows as the error unless the app gives one. */
export function useProblemField<P extends FieldShellProps & { onInvalid?: (problem: InputProblem | null) => void }>(props: P) {
  const [problem, setProblem] = useState<InputProblem | null>(null);
  const [field, control] = splitField(props);
  const onInvalid = (p: InputProblem | null) => { setProblem(p); props.onInvalid?.(p); };
  return [{ ...field, error: field.error ?? problem?.message }, { ...control, onInvalid }] as const;
}

/** A Field around a NumberInput. Text that isn't a valid number is explained under it, unless you give an `error`. */
export function NumberField(props: FieldShellProps & Omit<NumberInputProps, keyof FieldShellProps>) {
  const [field, number] = useProblemField(props);
  return <Field {...field} control={(wiring) => <NumberInput {...(number as unknown as NumberInputProps)} {...wiring} />} />;
}
