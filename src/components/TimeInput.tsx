import { Popover as Base } from '@base-ui/react/popover';
import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react';
import { formatDateTimeInput, fromWallTime, parseDateTimeInput, parseTimeInput, stepTime, toWallTime, type ISOTime, type WallTime } from '../clock.js';
import { addDays, dateInputPattern, datePresets, parseISODate, todayISO, type DatePreset, type ISODate } from '../dates.js';
import { ICalendar } from '../icons.js';
import { useDraft, type InputProblem, type Parsed } from '../internal/draft.js';
import { PopupLayer } from '../internal/PopupLayer.js';
import { useMergedRefs } from '../internal/props.js';
import { cx, useLocale, useMessages } from '../ui-context.js';
import { Calendar, CalendarClear, CURRENT_DAY } from './Calendar.js';
import { Field, inputClasses, type FieldShellProps, type InputVariant } from './form.js';
import { useProblemField } from './NumberInput.js';

type TimeInputOwn = {
  /** `HH:MM` on the 24-hour clock. */
  value: ISOTime | null;
  /** Called when the person leaves the field or presses Enter, with null for an empty field. */
  onChange: (value: ISOTime | null) => void;
  min?: ISOTime;
  max?: ISOTime;
  /** Minutes that Up and Down move by. Any time can be typed. Default 15. */
  step?: number;
  size?: 'sm' | 'md';
  /** `cell`: borderless, for a table cell. */
  variant?: InputVariant;
  /** Accessible name when no Field labels it. */
  label?: string;
  /** Called with the problem when the text can't be taken (it stays in the field, marked invalid), and with null once it is fixed. */
  onInvalid?: (problem: InputProblem | null) => void;
};
export type TimeInputProps = TimeInputOwn & Omit<ComponentPropsWithRef<'input'>, keyof TimeInputOwn | 'type' | 'defaultValue'>;

/** Up and Down without a modifier: which way. */
const arrow = (e: { key: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean }) =>
  (e.altKey || e.ctrlKey || e.metaKey ? null : e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : null);

/**
 * A time you type, on the 24-hour clock: 17:30, 17.30, 1730, 9. Up and Down move it by `step`. Text that isn't a time
 * stays in the field, marked invalid. For a time on a date, use DateTimeInput.
 */
export function TimeInput({ value, onChange, min, max, step = 15, size, variant, label, onInvalid, className, ref, onBlur, onKeyDown, ...rest }: TimeInputProps) {
  const m = useMessages();
  const input = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(input, ref);
  const valid = value === null ? null : parseTimeInput(value);
  const locked = rest.readOnly || rest.disabled;
  const parse = (text: string): Parsed<ISOTime> => {
    const time = parseTimeInput(text);
    if (!time) return { problem: { reason: 'format', message: m.invalidTime } };
    if (min && time < min) return { problem: { reason: 'min', message: m.dateTooEarly(min) } };
    if (max && time > max) return { problem: { reason: 'max', message: m.dateTooLate(max) } };
    return { value: time };
  };
  const draft = useDraft<ISOTime>(input, { value: valid, shown: valid ?? '', parse, onChange, onInvalid, locked });
  const move = (by: 1 | -1) => {
    const from = parseTimeInput(draft.text);
    if (!from) return;
    const to = stepTime(from, by, step);
    draft.set(min && to < min ? min : max && to > max ? max : to);
  };
  return (
    <input autoComplete="off" placeholder={m.timePattern} aria-label={label} {...rest} {...draft.field} ref={refs} type="text" data-pv="time-input"
      className={cx('pv-in pv-time-input', inputClasses(size, variant), className)} aria-invalid={draft.problem ? true : rest['aria-invalid']}
      onBlur={(e) => { draft.field.onBlur(); onBlur?.(e); }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || locked) return;
        const by = arrow(e);
        if (by) { e.preventDefault(); move(by); } else draft.field.onKeyDown(e);
      }} />
  );
}

/** A Field around a TimeInput. Text that isn't a valid time is explained under it, unless you give an `error`. */
export function TimeField(props: FieldShellProps & Omit<TimeInputProps, keyof FieldShellProps>) {
  const [field, time] = useProblemField(props);
  return <Field {...field} control={(wiring) => <TimeInput {...(time as unknown as TimeInputProps)} {...wiring} />} />;
}

type DateTimeInputOwn = {
  /** An ISO instant: "2026-12-22T16:30:00.000Z". */
  value: string | null;
  /** Called when the person leaves the field, presses Enter or picks a day, with an instant in UTC, or null for an empty field. */
  onChange: (value: string | null) => void;
  /** The IANA zone the date and time are written and read in, e.g. "Europe/Warsaw". Default: the browser's. Say which one in the label or hint. */
  timeZone?: string;
  /** Gives a date typed without a year its year, and a time typed alone its date while the field is empty. Default: today. */
  referenceDate?: ISODate;
  /** The time of a day picked in the calendar while the field is empty. Default 09:00. */
  defaultTime?: ISOTime;
  /** ISO instants. */
  min?: string;
  max?: string;
  /** Minutes that Up and Down move the time by. Any time can be typed. Default 15. */
  step?: number;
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
  /** Called with the problem when the text can't be taken (it stays in the field, marked invalid), and with null once it is fixed. */
  onInvalid?: (problem: InputProblem | null) => void;
};
export type DateTimeInputProps = DateTimeInputOwn & Omit<ComponentPropsWithRef<'input'>, keyof DateTimeInputOwn | 'type' | 'defaultValue'>;

/**
 * A moment you type as a date and a 24-hour time in one field: 22.12.2026 17:30, 22.12 1730, or 17:30 alone to change
 * the time. Up and Down move the part the cursor is in; Alt+Down or the button opens the calendar, which keeps the
 * time. The value is an instant, whatever zone it is shown in. `className` goes on the outer box, the other props and
 * `ref` on the input.
 */
export function DateTimeInput({ value, onChange, timeZone, defaultTime = '09:00', min, max, step = 15, clearable, presets, size, variant, label, locale: ownLocale, weekStartsOn, onInvalid,
  referenceDate: ownReference, className, style, ref, onBlur, onKeyDown, ...rest }: DateTimeInputProps) {
  const m = useMessages();
  const locale = useLocale(ownLocale);
  const input = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(input, ref);
  const [box, setBox] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const at = toWallTime(value, timeZone);
  const [today] = useState(() => toWallTime(new Date().toISOString(), timeZone)?.date ?? todayISO());
  const referenceDate = ownReference ?? today;
  const locked = rest.readOnly || rest.disabled;
  const write = (w: WallTime) => formatDateTimeInput(w, locale);
  const read = (text: string) => parseDateTimeInput(text, { locale, timeZone, referenceDate, day: at?.date });
  /** The value itself while it shows the same minute, so its seconds and its way of writing stay. */
  const instant = (w: WallTime) => (at && at.date === w.date && at.time === w.time ? value! : fromWallTime(w, timeZone));
  const bounded = (iso: string) => (min && Date.parse(iso) < Date.parse(min) ? min : max && Date.parse(iso) > Date.parse(max) ? max : iso);
  const parse = (text: string): Parsed<string> => {
    const wall = read(text);
    if (!wall) return { problem: { reason: 'format', message: m.invalidDateTime } };
    const iso = instant(wall);
    const out = bounded(iso);
    if (out === iso) return { value: iso };
    const limit = write(toWallTime(out, timeZone)!);
    return { problem: out === min ? { reason: 'min', message: m.dateTooEarly(limit) } : { reason: 'max', message: m.dateTooLate(limit) } };
  };
  const shown = at ? write(at) : '';
  const draft = useDraft<string>(input, { value: at ? value : null, shown, parse, onChange, onInvalid, locked });

  /** What to select once the field shows its new text: a stepped part keeps the cursor. */
  const select = useRef<'date' | 'time' | null>(null);
  useLayoutEffect(() => {
    const el = input.current;
    if (!select.current || !el || el.ownerDocument.activeElement !== el) return;
    const cut = el.value.lastIndexOf(' ');
    if (select.current === 'time') el.setSelectionRange(cut + 1, el.value.length); else el.setSelectionRange(0, cut);
    select.current = null;
  });
  const move = (el: HTMLInputElement, by: 1 | -1) => {
    const from = read(draft.text);
    if (!from) return;
    const part = (el.selectionStart ?? 0) > el.value.trimEnd().lastIndexOf(' ') ? 'time' : 'date';
    select.current = part;
    draft.set(bounded(instant(part === 'time' ? { ...from, time: stepTime(from.time, by, step) } : { ...from, date: addDays(from.date, by) })));
  };
  const pick = (date: ISODate) => {
    select.current = 'time';
    draft.set(bounded(instant({ date, time: at?.time ?? defaultTime })));
    setOpen(false);
  };
  const pattern = `${dateInputPattern(locale, { day: m.dayPattern, month: m.monthPattern, year: m.yearPattern })} ${m.timePattern}`;
  return (
    <span className={cx('pv-date-input', className)} style={style} ref={setBox} data-pv="date-time-input">
      <input autoComplete="off" placeholder={pattern} aria-label={label} {...rest} {...draft.field} ref={refs}
        type="text" className={cx('pv-in', inputClasses(size, variant))} aria-invalid={draft.problem ? true : rest['aria-invalid']}
        onBlur={(e) => { draft.field.onBlur(); onBlur?.(e); }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || locked) return;
          const by = arrow(e);
          if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); draft.commit(); setOpen(true); }
          else if (by) { e.preventDefault(); move(e.currentTarget, by); }
          else draft.field.onKeyDown(e);
        }} />
      <Base.Root open={open} onOpenChange={setOpen} modal={false}>
        <Base.Trigger type="button" className="pv-date-input-btn" data-part="trigger" disabled={locked} aria-label={m.openCalendar}><ICalendar size={15} /></Base.Trigger>
        <PopupLayer anchor={box} className="pv-popover-calendar" data-pv="date-popover" aria-label={label ?? m.calendar} finalFocus={input} focusOn={CURRENT_DAY}>
          <Calendar value={at && parseISODate(at.date) ? at.date : null} min={toWallTime(min, timeZone)?.date} max={toWallTime(max, timeZone)?.date} weekStartsOn={weekStartsOn} locale={locale} today={today} openOn={referenceDate} label={label}
            presets={presets === true ? datePresets : presets} onChange={pick}
            footer={clearable && at ? <CalendarClear onClear={() => { draft.set(null); setOpen(false); }} /> : undefined} />
        </PopupLayer>
      </Base.Root>
    </span>
  );
}

/** A Field around a DateTimeInput. Text that can't be read is explained under it, unless you give an `error`. */
export function DateTimeField(props: FieldShellProps & Omit<DateTimeInputProps, keyof FieldShellProps>) {
  const [field, input] = useProblemField(props);
  return <Field {...field} control={(wiring) => <DateTimeInput {...(input as unknown as DateTimeInputProps)} {...wiring} />} />;
}
