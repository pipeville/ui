import { Popover as Base } from '@base-ui/react/popover';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { todayISO, type ISODate } from '../dates.js';
import { ICalendar, IChevronDown, IChevronLeft, IChevronRight } from '../icons.js';
import { dateTimeFormat } from '../internal/format.js';
import { useLayer } from '../internal/layer.js';
import { formatPeriod, periodOf, periodUnit, shiftPeriod, type Period, type PeriodUnit } from '../periods.js';
import { cx, useLocale, useMessages } from '../provider.js';
import { StatusDot, type DotTone } from './data.js';

export interface PeriodPickerProps {
  /** What is picked: "2026-12" for a month, "2026-Q4" for a quarter, "2026" for a year. */
  unit?: PeriodUnit;
  value: Period | null;
  onChange: (value: Period) => void;
  /** The first and last period that can be picked. */
  min?: Period;
  max?: Period;
  /** Arrows on both sides that go one period back or forward. */
  steppers?: boolean;
  /** Dots on periods, by value: closed months, months with something missing. Give a `label` so the dot is read out too. */
  marks?: Readonly<Record<Period, DotTone | { tone: DotTone; label: string }>>;
  size?: 'sm' | 'md';
  /** Accessible name when no Field labels it, e.g. "Accounting month". */
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Which edges line up with the button. */
  align?: 'start' | 'end';
  /** Month names. Default: UIProvider's `locale`, else the browser's. */
  locale?: string;
  /** Today, for tests; the browser's date by default. */
  today?: ISODate;
  className?: string;
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

/** Years on one page of the year grid. */
const YEARS = 12;
const COLUMNS: Record<PeriodUnit, number> = { month: 3, quarter: 2, year: 3 };

/**
 * Picks a whole month, quarter or year: the period a report or a ledger is about. A button with the period's name
 * opens a year of months or quarters (or a page of years). Arrow keys move, Page Up and Down turn the year, Enter
 * picks. Use it in a Toolbar, or in a Field through `control`.
 */
export function PeriodPicker({ unit = 'month', value, onChange, min, max, steppers, marks, size, label, placeholder, disabled, align = 'start', locale: ownLocale, today = todayISO(), className, id, ...aria }: PeriodPickerProps) {
  const m = useMessages();
  const locale = useLocale(ownLocale);
  const layer = useLayer();
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const picked = periodUnit(value) === unit ? value : null;
  const name = (p: Period) => formatPeriod(p, { locale, quarter: m.quarterOfYear });
  const off = (p: Period) => (!!min && p < min) || (!!max && p > max);
  const clamp = (p: Period) => (min && p < min ? min : max && p > max ? max : p);
  const text = picked ? name(picked) : placeholder ?? m.pickPeriod;
  const step = (by: number) => { if (picked) onChange(shiftPeriod(picked, by)); };
  const cannot = (by: number) => disabled || !picked || off(shiftPeriod(picked, by));
  return (
    <span className={cx('pv-period', size === 'sm' && 'pv-period-sm', className)} data-pv="period-picker">
      {steppers && <button type="button" className="pv-period-step" data-part="previous" aria-label={m.previousPeriod} disabled={cannot(-1)} onClick={() => step(-1)}><IChevronLeft size={15} /></button>}
      <Base.Root open={open} onOpenChange={setOpen} modal={false}>
        <Base.Trigger type="button" id={id} {...aria} className={cx('pv-in pv-period-trigger', size && `pv-${size}`)} data-part="trigger" disabled={disabled} aria-haspopup="dialog"
          aria-label={label ? `${label}: ${text}` : undefined} data-empty={picked ? undefined : ''}>
          <ICalendar size={15} className="pv-datepicker-icon" />
          <span className="pv-period-text">{text}</span>
          <IChevronDown size={13} className="pv-period-chevron" />
        </Base.Trigger>
        <Base.Portal container={layer ?? undefined}>
          <Base.Positioner className="pv-popover-positioner" side="bottom" align={align} sideOffset={6} collisionPadding={8} positionMethod="fixed">
            <Base.Popup ref={popup} className="pv-popover pv-period-pop" data-pv="period-popover" aria-label={label ?? m.pickPeriod}
              initialFocus={() => popup.current?.querySelector<HTMLElement>('.pv-period-cell[tabindex="0"]') ?? true}>
              <PeriodGrid unit={unit} picked={picked} start={clamp(picked ?? periodOf(today, unit))} current={periodOf(today, unit)} off={off} clamp={clamp} marks={marks} name={name} locale={locale}
                onPick={(p) => { setOpen(false); if (p !== value) onChange(p); }} />
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
      {steppers && <button type="button" className="pv-period-step" data-part="next" aria-label={m.nextPeriod} disabled={cannot(1)} onClick={() => step(1)}><IChevronRight size={15} /></button>}
    </span>
  );
}

function PeriodGrid({ unit, picked, start, current, off, clamp, marks, name, locale, onPick }: {
  unit: PeriodUnit; picked: Period | null; start: Period; current: Period; off: (p: Period) => boolean; clamp: (p: Period) => Period;
  marks: PeriodPickerProps['marks']; name: (p: Period) => string; locale: string | undefined; onPick: (p: Period) => void;
}) {
  const m = useMessages();
  const grid = useRef<HTMLDivElement>(null);
  const keyNav = useRef(false);
  const [focus, setFocus] = useState(start);
  const year = Number(focus.slice(0, 4));
  const first = unit === 'year' ? year - (year % YEARS) : year;
  /** Periods on one page. */
  const page = unit === 'month' ? 12 : unit === 'quarter' ? 4 : YEARS;
  const pageStart = unit === 'month' ? `${focus.slice(0, 4)}-01` : unit === 'quarter' ? `${focus.slice(0, 4)}-Q1` : String(first).padStart(4, '0');
  const cells = Array.from({ length: page }, (_, i) => shiftPeriod(pageStart, i));
  const columns = COLUMNS[unit];
  const title = unit === 'year' ? `${cells[0]}–${cells.at(-1)}` : String(year);
  const short = (p: Period) => (unit === 'month' ? dateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(new Date(`${p}-01T00:00:00Z`)) : unit === 'quarter' ? m.quarter(Number(p[6])) : p);

  useEffect(() => {
    if (!keyNav.current) return;
    keyNav.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  });
  const onKey = (e: KeyboardEvent) => {
    const at = cells.indexOf(focus);
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns, PageUp: -page, PageDown: page, Home: -at, End: page - 1 - at }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    keyNav.current = true;
    setFocus(clamp(shiftPeriod(focus, by)));
  };
  const turn = (by: number) => setFocus(clamp(shiftPeriod(focus, by * page)));

  return (
    <>
      <div className="pv-cal-head">
        <button type="button" className="pv-cal-nav" data-part="prev" aria-label={unit === 'year' ? m.previousYears : m.previousYear} disabled={off(shiftPeriod(cells[0]!, -1))} onClick={() => turn(-1)}><IChevronLeft size={15} /></button>
        <span className="pv-cal-title" data-part="title" aria-live="polite">{title}</span>
        <button type="button" className="pv-cal-nav" data-part="next" aria-label={unit === 'year' ? m.nextYears : m.nextYear} disabled={off(shiftPeriod(cells.at(-1)!, 1))} onClick={() => turn(1)}><IChevronRight size={15} /></button>
      </div>
      {/* The arrow keys are handled once here; each period is a real button. */}
      {/* eslint-disable-next-line jsx-a11y-x/interactive-supports-focus */}
      <div className="pv-period-grid" role="grid" aria-label={title} data-unit={unit} ref={grid} onKeyDown={onKey}>
        {Array.from({ length: page / columns }, (_, r) => (
          <div key={r} role="row" className="pv-period-row">
            {cells.slice(r * columns, (r + 1) * columns).map((p) => {
              const mark = marks?.[p];
              const tone = typeof mark === 'string' ? mark : mark?.tone;
              const note = typeof mark === 'string' ? undefined : mark?.label;
              return (
                <span key={p} role="gridcell" aria-selected={p === picked}>
                  <button type="button" className="pv-period-cell" data-part="period" data-period={p} data-selected={p === picked ? '' : undefined} data-current={p === current ? '' : undefined}
                    aria-label={note ? `${name(p)}, ${note}` : name(p)} aria-current={p === current ? 'date' : undefined} tabIndex={p === focus ? 0 : -1} disabled={off(p)}
                    onFocus={() => setFocus(p)} onClick={() => onPick(p)}>
                    {short(p)}
                    {tone && <StatusDot tone={tone} size="sm" className="pv-period-mark" title={note} />}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
