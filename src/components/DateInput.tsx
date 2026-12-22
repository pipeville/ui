import { Popover as Base } from '@base-ui/react/popover';
import { useRef, useState, type ComponentPropsWithRef } from 'react';
import { addDays, clampDate, dateInputPattern, datePresets, formatDateInput, parseDateInput, parseISODate, todayISO, type DatePreset, type ISODate } from '../dates.js';
import { ICalendar } from '../icons.js';
import { useDraft, type InputProblem, type Parsed } from '../internal/draft.js';
import { useLayer } from '../internal/layer.js';
import { useMergedRefs } from '../internal/props.js';
import { cx, useLocale, useMessages } from '../provider.js';
import { Calendar, CalendarClear } from './Calendar.js';
import { Field, inputClasses, type FieldShellProps, type InputVariant } from './form.js';
import { useProblemField } from './NumberInput.js';

type DateInputOwn = {
  value: ISODate | null;
  /** Called when the person leaves the field, presses Enter or picks a day, with null for an empty field. */
  onChange: (value: ISODate | null) => void;
  /** Gives a date typed without a year its year: the period being worked in. Default: today. */
  referenceDate?: ISODate;
  min?: ISODate;
  max?: ISODate;
  /** Adds Clear to the calendar. */
  clearable?: boolean;
  /** Shortcuts beside the calendar. `true` uses the defaults (Today, Tomorrow, Next Monday…). */
  presets?: DatePreset<ISODate>[] | true;
  size?: 'sm' | 'md';
  /** `cell`: borderless, for a table cell. */
  variant?: InputVariant;
  /** Accessible name when no Field labels it. */
  label?: string;
  /** How dates are written and read. Default: UIProvider's `locale`, else the browser's. */
  locale?: string;
  weekStartsOn?: 0 | 1;
  /** Today, for tests; the browser's date by default. */
  today?: ISODate;
  /** Called with the problem when the text can't be taken (it stays in the field, marked invalid), and with null once it is fixed. */
  onInvalid?: (problem: InputProblem | null) => void;
};
export type DateInputProps = DateInputOwn & Omit<ComponentPropsWithRef<'input'>, keyof DateInputOwn | 'type' | 'defaultValue'>;

/**
 * A date you type, for forms filled in all day; DatePicker is the one you click. It takes the locale's own way of
 * writing (22.12.2026, 22.12, 2212, 221226) and 2026-12-22, and fills in the year. Up and Down move a day, Alt+Down or
 * the button opens the calendar. Text that isn't a date stays in the field, marked invalid. `className` goes on the
 * outer box, the other props and `ref` on the input.
 */
export function DateInput({ value, onChange, today = todayISO(), referenceDate = today, min, max, clearable, presets, size, variant, label, locale: ownLocale, weekStartsOn, onInvalid,
  className, style, ref, onFocus, onBlur, onKeyDown, ...rest }: DateInputProps) {
  const m = useMessages();
  const locale = useLocale(ownLocale);
  const layer = useLayer();
  const input = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(input, ref);
  const popup = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const valid = parseISODate(value) ? value : null;
  const locked = rest.readOnly || rest.disabled;
  const write = (d: ISODate) => formatDateInput(d, locale);
  const parse = (text: string): Parsed<ISODate> => {
    const date = parseDateInput(text, { locale, referenceDate });
    if (!date) return { problem: { reason: 'format', message: m.invalidDate } };
    if (min && date < min) return { problem: { reason: 'min', message: m.dateTooEarly(write(min)) } };
    if (max && date > max) return { problem: { reason: 'max', message: m.dateTooLate(write(max)) } };
    return { value: date };
  };
  const draft = useDraft<ISODate>(input, { value: valid, shown: valid ? write(valid) : '', parse, onChange, onInvalid, locked });
  const step = (by: number) => {
    const from = draft.text.trim() ? parseDateInput(draft.text, { locale, referenceDate }) : null;
    if (from) draft.set(clampDate(addDays(from, by), min, max));
    else if (!draft.text.trim()) draft.set(clampDate(referenceDate, min, max));
  };
  return (
    <span className={cx('pv-date-input', className)} style={style} ref={setBox} data-pv="date-input">
      <input autoComplete="off" placeholder={dateInputPattern(locale, { day: m.dayPattern, month: m.monthPattern, year: m.yearPattern })} aria-label={label} {...rest} {...draft.field} ref={refs}
        type="text" className={cx('pv-in', inputClasses(size, variant))} aria-invalid={draft.problem ? true : rest['aria-invalid']}
        onBlur={(e) => { draft.field.onBlur(); onBlur?.(e); }}
        onFocus={onFocus}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || locked) return;
          if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); draft.commit(); setOpen(true); }
          else if (!e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); step(e.key === 'ArrowUp' ? 1 : -1); }
          else draft.field.onKeyDown(e);
        }} />
      <Base.Root open={open} onOpenChange={setOpen} modal={false}>
        <Base.Trigger type="button" className="pv-date-input-btn" data-part="trigger" disabled={locked} aria-label={m.openCalendar}><ICalendar size={15} /></Base.Trigger>
        <Base.Portal container={layer ?? undefined}>
          <Base.Positioner className="pv-popover-positioner" anchor={box} side="bottom" align="start" sideOffset={6} collisionPadding={8} positionMethod="fixed">
            <Base.Popup ref={popup} className="pv-popover pv-popover-calendar" data-pv="date-popover" aria-label={label ?? m.calendar} finalFocus={input}
              initialFocus={() => popup.current?.querySelector<HTMLElement>('.pv-cal-day[tabindex="0"]') ?? true}>
              <Calendar value={valid} min={min} max={max} weekStartsOn={weekStartsOn} locale={locale} today={today} label={label} presets={presets === true ? datePresets : presets}
                onChange={(d) => { draft.set(d); setOpen(false); }}
                footer={clearable && valid ? <CalendarClear onClear={() => { draft.set(null); setOpen(false); }} /> : undefined} />
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </span>
  );
}

/** A Field around a DateInput. Text that isn't a valid date is explained under it, unless you give an `error`. */
export function DateField(props: FieldShellProps & Omit<DateInputProps, keyof FieldShellProps>) {
  const [field, date] = useProblemField(props);
  return <Field {...field} control={(wiring) => <DateInput {...(date as unknown as DateInputProps)} {...wiring} />} />;
}
