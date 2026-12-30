import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Popover as Base } from '@base-ui/react/popover';
import { PopupLayer } from '../internal/PopupLayer.js';
import { RangeSteps } from '../internal/RangeSteps.js';
import {
  addDays, addMonths, clampDate, datePresets as defaultDatePresets, formatDate, formatRange, inRange, longDate, monthGrid, monthTitle, orderedRange, parseISODate,
  rangePresets as defaultRangePresets, sameMonth, startOfMonth, startOfWeek, todayISO, weekdayNames, type DatePreset, type DateRange, type ISODate,
} from '../dates.js';
import { ICalendar, IChevronLeft, IChevronRight, IX } from '../icons.js';
import { presetLabel } from '../messages.js';
import { cx, useLocale, useMessages } from '../ui-context.js';

/** What the calendar shows and how it reads dates. Shared by Calendar, DatePicker and DateRangePicker. */
interface CalendarBase {
  /** Months side by side: 1 or 2. */
  months?: 1 | 2;
  /** Earliest and latest dates that can be picked (YYYY-MM-DD). */
  min?: ISODate;
  max?: ISODate;
  /** 1: weeks start on Monday (default). 0: on Sunday. */
  weekStartsOn?: 0 | 1;
  /** Month and weekday names. Default: UIProvider's `locale`, else the browser's language. */
  locale?: string;
  /** Today, for tests and stories; the browser's date by default. */
  today?: ISODate;
}

export type CalendarProps = CalendarBase & {
  /** Accessible name of the calendar, e.g. "Deadline". */
  label?: string;
  className?: string;
  /** The day it opens on while nothing is chosen, e.g. the period being worked in. Default: today. */
  openOn?: ISODate;
  /** Under the months: a Clear button, a note. */
  footer?: ReactNode;
} & (
  | { mode?: 'single'; value: ISODate | null; onChange: (value: ISODate) => void; presets?: DatePreset<ISODate>[] }
  | { mode: 'range'; value: DateRange | null; onChange: (value: DateRange) => void; presets?: DatePreset<DateRange>[] }
);

/**
 * One calendar for every date choice: a single date or a range, one or two months side by side, and an
 * optional list of shortcuts ("Last 7 days") on the left. Dates are YYYY-MM-DD strings.
 *
 * A range takes two clicks (start, then end, in either order) and previews under the pointer; the
 * shortcuts apply at once. The days are a grid: arrows move a day or a week, Page Up/Down a month,
 * Home/End the week's ends, Enter or Space picks.
 *
 * Usually opened from a DatePicker or DateRangePicker; render it directly to embed it in a page or panel.
 */
export function Calendar(props: CalendarProps) {
  const { months = 1, min, max, weekStartsOn = 1, label, className, footer } = props;
  const m = useMessages();
  const locale = useLocale(props.locale);
  const today = props.today ?? todayISO();
  const range = props.mode === 'range';
  const selected: ISODate | null = range ? (props.value?.start ?? null) : props.value;
  const first = clampDate(selected ?? props.openOn ?? today, min, max);

  // The first visible month, the day that has keyboard focus, and a range's first pick.
  const [view, setView] = useState(() => startOfMonth(first));
  const [focus, setFocus] = useState(first);
  const [anchor, setAnchor] = useState<ISODate | null>(null);
  const [hover, setHover] = useState<ISODate | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const keyNav = useRef(false);

  const shown = useMemo(() => Array.from({ length: months }, (_, i) => addMonths(view, i)), [view, months]);
  const lastShown = shown[shown.length - 1]!;
  const disabled = (d: ISODate) => (!!min && d < min) || (!!max && d > max);
  const preview: DateRange | null = range ? (anchor ? orderedRange(anchor, hover ?? anchor) : props.value) : null;

  /** Moves keyboard focus to a day, turning the months so it stays on screen. */
  const moveFocus = (d: ISODate) => {
    setFocus(d);
    if (d < view) setView(startOfMonth(d));
    else if (d > lastShown && !sameMonth(d, lastShown)) setView(startOfMonth(addMonths(d, -(months - 1))));
  };
  /** The arrows: turn the months, and take the focused day along. */
  const turn = (by: number) => {
    setView(addMonths(view, by));
    setFocus(clampDate(addMonths(focus, by), min, max));
  };
  // After keyboard navigation, DOM focus follows the focused day.
  useEffect(() => {
    if (!keyNav.current) return;
    keyNav.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focus}"]:not([data-outside])`)?.focus();
  });

  const pick = (d: ISODate) => {
    if (disabled(d)) return;
    setFocus(d);
    if (props.mode !== 'range') return props.onChange(d);
    if (!anchor) {
      setAnchor(d);
      setHover(d);
      return;
    }
    setAnchor(null);
    setHover(null);
    props.onChange(orderedRange(anchor, d));
  };

  const applyPreset = (p: DatePreset<ISODate> | DatePreset<DateRange>) => {
    setAnchor(null);
    setHover(null);
    if (props.mode === 'range') {
      const r = (p as DatePreset<DateRange>).value(today);
      setFocus(r.end);
      setView(startOfMonth(months === 2 && !sameMonth(r.start, r.end) ? addMonths(r.end, -1) : r.start));
      props.onChange(r);
    } else {
      const d = (p as DatePreset<ISODate>).value(today);
      setFocus(d);
      setView(startOfMonth(d));
      props.onChange(d);
    }
  };

  const onKey = (e: KeyboardEvent) => {
    const moves: Record<string, () => ISODate> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focus, e.shiftKey ? 12 : 1),
      Home: () => startOfWeek(focus, weekStartsOn),
      End: () => addDays(startOfWeek(focus, weekStartsOn), 6),
    };
    if (moves[e.key]) {
      e.preventDefault();
      keyNav.current = true;
      const next = clampDate(moves[e.key]!(), min, max);
      moveFocus(next);
      if (anchor) setHover(next);
    } else if (e.key === 'Escape' && anchor) {
      e.stopPropagation();
      setAnchor(null);
      setHover(null);
    }
  };

  const presets = props.presets;
  const activePreset = (p: DatePreset<ISODate> | DatePreset<DateRange>) => {
    if (!props.value) return false;
    const v = p.value(today);
    return typeof v === 'string' ? v === props.value : typeof props.value === 'object' && v.start === props.value.start && v.end === props.value.end;
  };
  const names = weekdayNames(locale, weekStartsOn);

  return (
    <div className={cx('pv-cal', className)} data-pv="calendar" data-mode={range ? 'range' : 'single'} role="group" aria-label={label ?? (range ? m.chooseDates : m.chooseDate)}>
      {!!presets?.length && (
        <div className="pv-cal-presets" data-part="presets" role="listbox" aria-label={m.shortcuts}>
          {presets.map((p) => (
            <button key={p.label} type="button" role="option" className="pv-cal-preset" data-part="preset" aria-selected={activePreset(p)} data-state={activePreset(p) ? 'on' : undefined}
              onClick={() => applyPreset(p)}>{presetLabel(p.label, m)}</button>
          ))}
        </div>
      )}
      <div className="pv-cal-main" data-part="main">
        {/* Arrow keys for the day grid are handled once here; each day is a real button. */}
        {/* eslint-disable-next-line jsx-a11y-x/no-static-element-interactions */}
        <div className="pv-cal-months" data-part="months" ref={grid} onKeyDown={onKey} onMouseLeave={() => anchor && setHover(null)}>
          {shown.map((month, i) => {
            const days = monthGrid(month, weekStartsOn);
            return (
              <div key={month} className="pv-cal-month" data-part="month">
                <div className="pv-cal-head" data-part="head">
                  {i === 0 ? <button type="button" className="pv-cal-nav" data-part="prev" aria-label={m.previousMonth} disabled={!!min && addMonths(month, -1) < startOfMonth(min)} onClick={() => turn(-1)}><IChevronLeft size={15} /></button> : <span className="pv-cal-nav-space" />}
                  <span className="pv-cal-title" data-part="title" aria-live="polite">{monthTitle(month, locale)}</span>
                  {i === shown.length - 1 ? <button type="button" className="pv-cal-nav" data-part="next" aria-label={m.nextMonth} disabled={!!max && addMonths(month, 1) > max} onClick={() => turn(1)}><IChevronRight size={15} /></button> : <span className="pv-cal-nav-space" />}
                </div>
                <div className="pv-cal-grid" role="grid" aria-label={monthTitle(month, locale)} data-part="grid">
                  <div className="pv-cal-row" role="row">
                    {names.map((n) => <span key={n} className="pv-cal-wd" role="columnheader" data-part="weekday" aria-label={n}>{n.slice(0, 2)}</span>)}
                  </div>
                  {Array.from({ length: 6 }, (_, w) => (
                    <div key={w} className="pv-cal-row" role="row">
                      {days.slice(w * 7, w * 7 + 7).map((d) => {
                        const outside = !sameMonth(d, month);
                        const inSel = range ? inRange(d, preview) : d === selected;
                        const isStart = range && preview?.start === d;
                        const isEnd = range && preview?.end === d;
                        const off = disabled(d);
                        return (
                          <span key={d} role="gridcell" className="pv-cal-cell" aria-selected={!outside && inSel ? true : undefined}
                            data-in-range={range && !outside && inSel ? '' : undefined} data-range-start={!outside && isStart ? '' : undefined} data-range-end={!outside && isEnd ? '' : undefined}>
                            {outside ? <span className="pv-cal-day" data-part="day" data-outside="" aria-hidden="true">{Number(d.slice(8))}</span> : (
                              <button type="button" className="pv-cal-day" data-part="day" data-date={d} tabIndex={d === focus ? 0 : -1}
                                aria-label={longDate(d, locale)} aria-current={d === today ? 'date' : undefined} disabled={off}
                                data-today={d === today ? '' : undefined} data-selected={(range ? isStart || isEnd : inSel) ? '' : undefined} data-pending={anchor ? '' : undefined}
                                onClick={() => pick(d)} onMouseEnter={() => anchor && setHover(d)} onFocus={() => setFocus(d)}>
                                {Number(d.slice(8))}
                              </button>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {(footer || (range && anchor)) && (
          <div className="pv-cal-foot" data-part="footer">
            {range && anchor ? <span className="pv-cal-hint">{hover && hover < anchor ? m.pickStartDate : m.pickEndDate}</span> : null}
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/** The day the keyboard is on: a panel with a Calendar in it focuses this one when it opens. */
export const CURRENT_DAY = '.pv-cal-day[tabindex="0"]';

/** The trigger look: `field` is an input-like box for forms, `inline` a quiet text button for detail rows (click to edit). */
export type DatePickerVariant = 'field' | 'inline';

interface PickerBase extends CalendarBase {
  placeholder?: string;
  /** Shows a Clear button in the calendar; picking it sends null. */
  clearable?: boolean;
  variant?: DatePickerVariant;
  /** Which edges line up with the trigger. */
  align?: 'start' | 'end';
  disabled?: boolean;
  /** Accessible name when no Field labels it. */
  label?: string;
  className?: string;
  /** From Field's `control`: the id its label points at, and the hint/error wiring. */
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

/**
 * The trigger and its floating calendar, on Base UI Popover. The panel is portalled (to <body>, or into the
 * Dialog around it) with fixed positioning, so a scrolling container can't clip it; it opens below the trigger,
 * or above when there's no room, and stays inside the window. Opening focuses the calendar's current day;
 * closing after a pick or Escape gives focus back to the trigger. Escape closes only the calendar, not a
 * Dialog around it.
 */
function PickerShell({ text, empty, base, children }: {
  text: string; empty: boolean; base: PickerBase;
  children: (close: () => void) => ReactNode;
}) {
  const m = useMessages();
  const [open, setOpen] = useState(false);
  const variant = base.variant ?? 'field';
  const close = () => setOpen(false);
  return (
    <span className={cx('pv-datepicker', `pv-datepicker-${variant}`, base.className)}>
      <Base.Root open={open} onOpenChange={setOpen} modal={false}>
        <Base.Trigger type="button" id={base.id} className={cx(variant === 'field' ? 'pv-in pv-datepicker-trigger' : 'pv-datepicker-inline')} data-pv="date-trigger"
          data-state={open ? 'open' : 'closed'} data-empty={empty ? '' : undefined} disabled={base.disabled} aria-haspopup="dialog"
          aria-label={base.label ? `${base.label}: ${text}` : undefined} aria-describedby={base['aria-describedby']} aria-invalid={base['aria-invalid']}>
          {variant === 'field' && <ICalendar size={15} className="pv-datepicker-icon" />}
          <span className="pv-datepicker-text">{text}</span>
        </Base.Trigger>
        <PopupLayer align={base.align} className="pv-popover-calendar" data-pv="date-popover" aria-label={base.label ?? m.calendar} focusOn={CURRENT_DAY}>
          {children(close)}
        </PopupLayer>
      </Base.Root>
    </span>
  );
}

/** The Clear button under a picker's calendar. */
export function CalendarClear({ onClear }: { onClear: () => void }) {
  const m = useMessages();
  return <button type="button" className="pv-cal-clear" data-part="clear" onClick={onClear}><IX size={13} />{m.clear}</button>;
}

/**
 * A date field: shows the date (or `placeholder`) and opens a Calendar under it. Picking a day closes
 * it. Use inside a Field via `control`, or `variant="inline"` for a detail row you click to change.
 */
export function DatePicker({ value, onChange, placeholder, clearable, presets, ...base }: PickerBase & {
  value: ISODate | null;
  onChange: (value: ISODate | null) => void;
  /** Shortcuts on the left. `true` uses the defaults (Today, Tomorrow, Next Monday…). */
  presets?: DatePreset<ISODate>[] | true;
}) {
  const m = useMessages();
  const locale = useLocale(base.locale);
  const valid = parseISODate(value) ? value : null;
  const text = valid ? formatDate(valid, { locale }) : placeholder ?? m.pickDate;
  return (
    <PickerShell text={text} empty={!valid} base={base}>
      {(close) => (
        <Calendar value={valid} months={base.months} min={base.min} max={base.max} weekStartsOn={base.weekStartsOn} locale={base.locale} today={base.today} label={base.label}
          presets={presets === true ? defaultDatePresets : presets}
          onChange={(d) => { onChange(d); close(); }}
          footer={clearable && valid ? <CalendarClear onClear={() => { onChange(null); close(); }} /> : undefined} />
      )}
    </PickerShell>
  );
}

/**
 * A date range field: two months side by side with shortcuts on the left ("Last 7 days", "This month").
 * Closes once both ends are picked or a shortcut is chosen.
 */
export function DateRangePicker({ value, onChange, placeholder, clearable, presets = true, months = 2, steppers, ...base }: PickerBase & {
  value: DateRange | null;
  onChange: (value: DateRange | null) => void;
  /** Shortcuts on the left; `true` (default) uses the standard list, `false` hides it. */
  presets?: DatePreset<DateRange>[] | boolean;
  /** Arrows on both sides that go one range back or forward: the previous 7 days, the month after. */
  steppers?: boolean;
}) {
  const m = useMessages();
  const locale = useLocale(base.locale);
  const text = value ? formatRange(value, { locale }) : placeholder ?? m.pickDates;
  const field = (
    <PickerShell text={text} empty={!value} base={base}>
      {(close) => (
        <Calendar mode="range" value={value} months={months} min={base.min} max={base.max} weekStartsOn={base.weekStartsOn} locale={base.locale} today={base.today} label={base.label}
          presets={presets === true ? defaultRangePresets : presets || undefined}
          onChange={(r) => { onChange(r); close(); }}
          footer={clearable && value ? <CalendarClear onClear={() => { onChange(null); close(); }} /> : undefined} />
      )}
    </PickerShell>
  );
  return steppers ? <RangeSteps range={value} onStep={onChange} min={base.min} max={base.max} disabled={base.disabled}>{field}</RangeSteps> : field;
}
