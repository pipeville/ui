import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLayer } from '../internal/layer.js';
import {
  addDays, addMonths, clampDate, datePresets as defaultDatePresets, formatDate, formatRange, inRange, longDate, monthGrid, monthTitle, orderedRange, parseISODate,
  rangePresets as defaultRangePresets, sameMonth, startOfMonth, startOfWeek, todayISO, weekdayNames, type DatePreset, type DateRange, type ISODate,
} from '../dates.js';
import { ICalendar, IChevronLeft, IChevronRight, IX } from '../icons.js';
import { cx } from '../provider.js';

/** What the calendar shows and how it reads dates. Shared by Calendar, DatePicker and DateRangePicker. */
interface CalendarBase {
  /** Months side by side: 1 or 2. */
  months?: 1 | 2;
  /** Earliest and latest dates that can be picked (YYYY-MM-DD). */
  min?: ISODate;
  max?: ISODate;
  /** 1: weeks start on Monday (default). 0: on Sunday. */
  weekStartsOn?: 0 | 1;
  /** Month and weekday names; the browser's language by default. */
  locale?: string;
  /** Today, for tests and stories; the browser's date by default. */
  today?: ISODate;
}

export type CalendarProps = CalendarBase & {
  /** Accessible name of the calendar, e.g. "Deadline". */
  label?: string;
  className?: string;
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
  const { months = 1, min, max, weekStartsOn = 1, locale, label, className, footer } = props;
  const today = props.today ?? todayISO();
  const range = props.mode === 'range';
  const selected: ISODate | null = range ? (props.value?.start ?? null) : props.value;

  // The first visible month, the day that has keyboard focus, and a range's first pick.
  const [view, setView] = useState(() => startOfMonth(clampDate(selected ?? today, min, max)));
  const [focus, setFocus] = useState(() => clampDate(selected ?? today, min, max));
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
    <div className={cx('cal', !!presets?.length && 'cal-with-presets', className)} data-pv="calendar" data-mode={range ? 'range' : 'single'} role="group" aria-label={label ?? (range ? 'Choose dates' : 'Choose a date')}>
      {!!presets?.length && (
        <div className="cal-presets" data-part="presets" role="listbox" aria-label="Shortcuts">
          {presets.map((p) => (
            <button key={p.label} type="button" role="option" className="cal-preset" data-part="preset" aria-selected={activePreset(p)} data-state={activePreset(p) ? 'on' : undefined}
              onClick={() => applyPreset(p)}>{p.label}</button>
          ))}
        </div>
      )}
      <div className="cal-main" data-part="main">
        {/* Arrow keys for the day grid are handled once here; each day is a real button. */}
        {/* eslint-disable-next-line jsx-a11y-x/no-static-element-interactions */}
        <div className="cal-months" data-part="months" ref={grid} onKeyDown={onKey} onMouseLeave={() => anchor && setHover(null)}>
          {shown.map((m, i) => {
            const days = monthGrid(m, weekStartsOn);
            return (
              <div key={m} className="cal-month" data-part="month">
                <div className="cal-head" data-part="head">
                  {i === 0 ? <button type="button" className="cal-nav" data-part="prev" aria-label="Previous month" disabled={!!min && addMonths(m, -1) < startOfMonth(min)} onClick={() => turn(-1)}><IChevronLeft size={15} /></button> : <span className="cal-nav-space" />}
                  <span className="cal-title" data-part="title" aria-live="polite">{monthTitle(m, locale)}</span>
                  {i === shown.length - 1 ? <button type="button" className="cal-nav" data-part="next" aria-label="Next month" disabled={!!max && addMonths(m, 1) > max} onClick={() => turn(1)}><IChevronRight size={15} /></button> : <span className="cal-nav-space" />}
                </div>
                <div className="cal-grid" role="grid" aria-label={monthTitle(m, locale)} data-part="grid">
                  <div className="cal-row" role="row">
                    {names.map((n) => <span key={n} className="cal-wd" role="columnheader" data-part="weekday" aria-label={n}>{n.slice(0, 2)}</span>)}
                  </div>
                  {Array.from({ length: 6 }, (_, w) => (
                    <div key={w} className="cal-row" role="row">
                      {days.slice(w * 7, w * 7 + 7).map((d) => {
                        const outside = !sameMonth(d, m);
                        const inSel = range ? inRange(d, preview) : d === selected;
                        const isStart = range && preview?.start === d;
                        const isEnd = range && preview?.end === d;
                        const off = disabled(d);
                        return (
                          <span key={d} role="gridcell" className="cal-cell" aria-selected={!outside && inSel ? true : undefined}
                            data-in-range={range && !outside && inSel ? '' : undefined} data-range-start={!outside && isStart ? '' : undefined} data-range-end={!outside && isEnd ? '' : undefined}>
                            {outside ? <span className="cal-day" data-part="day" data-outside="" aria-hidden="true">{Number(d.slice(8))}</span> : (
                              <button type="button" className="cal-day" data-part="day" data-date={d} tabIndex={d === focus ? 0 : -1}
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
          <div className="cal-foot" data-part="footer">
            {range && anchor ? <span className="cal-hint">Pick the {hover && hover < anchor ? 'start' : 'end'} date</span> : null}
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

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
 * The trigger and its floating calendar. The panel is portalled to <body> with fixed positioning, so a
 * scrolling container (a Dialog's body) can't clip it; it opens below the trigger, or above when there's
 * no room, and stays inside the window. Escape closes only the calendar, not a Dialog around it.
 */
function PickerShell({ text, empty, base, children }: {
  text: string; empty: boolean; base: PickerBase;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const layer = useLayer();
  const panel = useRef<HTMLDivElement>(null);
  const variant = base.variant ?? 'field';

  // Closing after a pick or Escape returns focus to the trigger (an outside click leaves it where it went).
  const [refocus, setRefocus] = useState(false);
  const close = (back = true) => {
    setOpen(false);
    setPos(null);
    setRefocus(back);
  };
  useEffect(() => {
    if (open || !refocus) return;
    trigger.current?.focus();
    setRefocus(false); // eslint-disable-line react-hooks/set-state-in-effect -- one-shot flag
  }, [open, refocus]);

  // Place the panel against the trigger, and again when the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const t = trigger.current?.getBoundingClientRect();
      const el = panel.current;
      if (!t || !el) return;
      const w = el.offsetWidth, h = el.offsetHeight, gap = 6, margin = 8;
      const below = t.bottom + gap + h <= window.innerHeight - margin || t.top - gap - h < margin;
      const top = below ? t.bottom + gap : t.top - gap - h;
      const left = Math.min(Math.max(margin, base.align === 'end' ? t.right - w : t.left), window.innerWidth - w - margin);
      setPos({ top, left });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, base.align]);

  // Outside clicks close it; Escape closes it before anything else hears the key (a Dialog would close too).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const n = e.target as Node;
      if (!panel.current?.contains(n) && !trigger.current?.contains(n)) close(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  // Opening moves focus into the calendar, to its current day.
  useEffect(() => {
    if (open && pos) panel.current?.querySelector<HTMLElement>('.cal-day[tabindex="0"]')?.focus({ preventScroll: true });
  }, [open, !!pos]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span className={cx('datepicker', `datepicker-${variant}`, base.className)}>
      {/* aria-invalid: a Field's invalid state, forwarded to the button that stands in for its input. */}
      {/* eslint-disable-next-line jsx-a11y-x/role-supports-aria-props */}
      <button ref={trigger} type="button" id={base.id} className={cx(variant === 'field' ? 'in datepicker-trigger' : 'datepicker-inline')} data-pv="date-trigger" data-state={open ? 'open' : 'closed'}
        data-empty={empty ? '' : undefined} disabled={base.disabled} aria-haspopup="dialog" aria-expanded={open}
        aria-label={base.label ? `${base.label}: ${text}` : undefined} aria-describedby={base['aria-describedby']} aria-invalid={base['aria-invalid']}
        onClick={() => (open ? close() : setOpen(true))}>
        {variant === 'field' && <ICalendar size={15} className="datepicker-icon" />}
        <span className="datepicker-text">{text}</span>
      </button>
      {open && createPortal(
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions -- onBlur closes the panel when focus leaves it
        <div ref={panel} className="popover popover-calendar" data-pv="date-popover" role="dialog" aria-label={base.label ?? 'Calendar'}
          style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? 'visible' : 'hidden' }}
          onBlur={(e) => {
            const to = e.relatedTarget as Node | null;
            if (to && !panel.current?.contains(to) && !trigger.current?.contains(to)) close(false);
          }}>
          {children(() => close())}
        </div>,
        layer ?? document.body,
      )}
    </span>
  );
}

const clearButton = (onClear: () => void) => (
  <button type="button" className="cal-clear" data-part="clear" onClick={onClear}><IX size={13} />Clear</button>
);

/**
 * A date field: shows the date (or `placeholder`) and opens a Calendar under it. Picking a day closes
 * it. Use inside a Field via `control`, or `variant="inline"` for a detail row you click to change.
 */
export function DatePicker({ value, onChange, placeholder = 'Pick a date', clearable, presets, ...base }: PickerBase & {
  value: ISODate | null;
  onChange: (value: ISODate | null) => void;
  /** Shortcuts on the left. `true` uses the defaults (Today, Tomorrow, Next Monday…). */
  presets?: DatePreset<ISODate>[] | true;
}) {
  const valid = parseISODate(value) ? value : null;
  const text = valid ? formatDate(valid, { locale: base.locale }) : placeholder;
  return (
    <PickerShell text={text} empty={!valid} base={base}>
      {(close) => (
        <Calendar value={valid} months={base.months} min={base.min} max={base.max} weekStartsOn={base.weekStartsOn} locale={base.locale} today={base.today} label={base.label}
          presets={presets === true ? defaultDatePresets : presets}
          onChange={(d) => { onChange(d); close(); }}
          footer={clearable && valid ? clearButton(() => { onChange(null); close(); }) : undefined} />
      )}
    </PickerShell>
  );
}

/**
 * A date range field: two months side by side with shortcuts on the left ("Last 7 days", "This month").
 * Closes once both ends are picked or a shortcut is chosen.
 */
export function DateRangePicker({ value, onChange, placeholder = 'Pick dates', clearable, presets = true, months = 2, ...base }: PickerBase & {
  value: DateRange | null;
  onChange: (value: DateRange | null) => void;
  /** Shortcuts on the left; `true` (default) uses the standard list, `false` hides it. */
  presets?: DatePreset<DateRange>[] | boolean;
}) {
  const text = value ? formatRange(value, { locale: base.locale }) : placeholder;
  return (
    <PickerShell text={text} empty={!value} base={base}>
      {(close) => (
        <Calendar mode="range" value={value} months={months} min={base.min} max={base.max} weekStartsOn={base.weekStartsOn} locale={base.locale} today={base.today} label={base.label}
          presets={presets === true ? defaultRangePresets : presets || undefined}
          onChange={(r) => { onChange(r); close(); }}
          footer={clearable && value ? clearButton(() => { onChange(null); close(); }) : undefined} />
      )}
    </PickerShell>
  );
}
