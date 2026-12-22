import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { formatRange, todayISO, type DateRange, type ISODate } from '../dates.js';
import { filterRangePresets, rangeValue, resolveRange, type ActiveFilter, type RangePreset, type SavedViews as SavedViewsState } from '../filters.js';
import { usePopover } from '../hooks.js';
import { ICheck, IChevronDown, IFunnel, IPlus, ITrash, IX } from '../icons.js';
import { numberFormat } from '../internal/format.js';
import { RangeSteps } from '../internal/RangeSteps.js';
import { matching } from '../internal/search.js';
import { presetLabel } from '../messages.js';
import { cx, useMessages, useUI } from '../ui-context.js';
import { Button } from './Button.js';
import { Calendar } from './Calendar.js';
import { Empty } from './feedback.js';
import { SearchInput } from './form.js';
import { Popover, PopoverAnchor, PopoverSeparator } from './Popover.js';
import { SegmentedControl, type SegmentOption } from './SegmentedControl.js';
import type { RootProps } from '../internal/props.js';

// ---------- layout ----------

/**
 * The bar above a list: search on the left, filters inline, extra filters behind "More filters", actions on
 * the right, applied filters as chips underneath. When the bar is narrow (a phone, a side panel) the filters
 * fold into one Filters button that opens them in a panel.
 */
export function FilterBar({ label: ownLabel, search, children, more, moreLabel, actions, active, count = 0, className }: {
  /** Accessible name of the bar. */
  label?: string;
  /** A FilterSearch (or any search box), first in the bar. */
  search?: ReactNode;
  /** The main filters (FilterSelect, FilterSegment, FilterDateRange, FilterToggle, FilterTokens, AddFilter). */
  children?: ReactNode;
  /** Filters shown on a second row after "More filters" is pressed. */
  more?: ReactNode;
  moreLabel?: string;
  /** Buttons on the right: refresh, export, create. */
  actions?: ReactNode;
  /** ActiveFilters, under the bar. */
  active?: ReactNode;
  /** Applied filters (useFilters `count`), shown on the folded Filters button and on More filters. */
  count?: number;
  className?: string;
}) {
  const m = useMessages();
  const label = ownLabel ?? m.filters;
  const [showMore, setShowMore] = useState(false);
  const fold = usePopover();
  return (
    <div className={cx('pv-fbar', className)} role="search" aria-label={label} data-pv="filter-bar">
      <div className="pv-fbar-row">
        {search && <div className="pv-fbar-search">{search}</div>}
        {(children || more) && (
          <div className="pv-fbar-filters">
            {children}
            {more && (
              <button type="button" className={cx('pv-ftrig', showMore && 'pv-on')} aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
                <IFunnel size={14} />{moreLabel ?? m.moreFilters}
              </button>
            )}
          </div>
        )}
        {(children || more) && (
          <PopoverAnchor anchor={fold.anchor} className="pv-fbar-fold">
            <button type="button" className={cx('pv-ftrig', count > 0 && 'pv-set')} aria-expanded={fold.open} onClick={() => fold.setOpen(!fold.open)}>
              <IFunnel size={14} />{label}{count > 0 && <span className="pv-ftrig-count">{count}</span>}
            </button>
            <Popover open={fold.open} label={label} className="pv-fbar-fold-panel" padded>
              {children}
              {more}
            </Popover>
          </PopoverAnchor>
        )}
        {actions && <div className="pv-fbar-actions">{actions}</div>}
      </div>
      {more && showMore && <div className="pv-fbar-row pv-fbar-more">{more}</div>}
      {active}
    </div>
  );
}

// ---------- controls ----------

/** The search box of a FilterBar. Typing waits `delay` ms before it calls onChange, so lists don't refetch per key. */
export function FilterSearch({ label, value, onChange, placeholder, delay = 250, shortcut, className }: {
  label?: string; value: string; onChange: (value: string) => void; placeholder?: string;
  delay?: number; shortcut?: ReactNode; className?: string;
}) {
  const m = useMessages();
  const [draft, setDraft] = useState(value);
  const last = useRef(value);
  // Follow outside changes (Clear all, back button) without fighting the user's typing.
  useEffect(() => {
    if (value !== last.current) { last.current = value; setDraft(value); }
  }, [value]);
  useEffect(() => {
    if (draft === last.current) return;
    const t = setTimeout(() => { last.current = draft; onChange(draft); }, delay);
    return () => clearTimeout(t);
  }, [draft, delay, onChange]);
  return <SearchInput icon label={label ?? m.search} value={draft} onChange={setDraft} placeholder={placeholder ?? m.search} shortcut={shortcut} className={className} />;
}

export interface FilterOption<T extends string = string> { value: T; label: ReactNode; count?: number; disabled?: boolean }

type SelectProps<T extends string> = {
  /** The filter's name, on the trigger ("Status") and as its accessible name. */
  label: string;
  options: FilterOption<T>[];
  /** A search box above the options (default: when there are more than 8). */
  searchable?: boolean;
  /** What the trigger says when nothing is picked. Default: just the label. */
  placeholder?: string;
  /** The value the page starts on (useFilters' initial). The trigger is highlighted only when the value differs. */
  initial?: T | null | T[];
  align?: 'start' | 'end';
  className?: string;
} & (
  | { multiple?: false; value: T | null; onChange: (value: T | null) => void }
  | { multiple: true; value: T[]; onChange: (value: T[]) => void }
);

/** True when the picked values equal the initial value (one value, a list, or none). */
function sameAs(picked: readonly string[], initial: string | null | readonly string[] | undefined) {
  const init = initial == null ? [] : typeof initial === 'string' ? [initial] : initial;
  return picked.length === init.length && picked.every((v) => init.includes(v));
}

const textOf = (n: ReactNode) => (typeof n === 'string' || typeof n === 'number' ? String(n) : '');
/** What a search over options looks in: the label, or the value when the label isn't text. */
const optionText = (o: FilterOption) => textOf(o.label) || o.value;

/** A dropdown filter: pick one value (or any), or several with `multiple`. The trigger shows what is picked. */
export function FilterSelect<T extends string>(props: SelectProps<T>) {
  const { label, options, placeholder, align, initial, className } = props;
  const { locale, messages: m } = useUI();
  const pop = usePopover();
  const [q, setQ] = useState('');
  const searchable = props.searchable ?? options.length > 8;
  const picked: T[] = props.multiple ? props.value : props.value === null ? [] : [props.value];
  const names = picked.map((v) => options.find((o) => o.value === v)?.label ?? v);
  const shown = useMemo(() => matching(options, q, optionText), [options, q]);

  const pick = (v: T) => {
    if (props.multiple) props.onChange(picked.includes(v) ? picked.filter((x) => x !== v) : [...picked, v]);
    else { props.onChange(picked[0] === v ? null : v); pop.setOpen(false); }
  };
  const clear = () => { if (props.multiple) props.onChange([]); else props.onChange(null); pop.setOpen(false); };

  return (
    <PopoverAnchor anchor={pop.anchor} className={className}>
      <button type="button" className={cx('pv-ftrig', picked.length > 0 && !sameAs(picked, initial) && 'pv-set')} aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => { setQ(''); pop.setOpen(!pop.open); }}>
        <span className="pv-ftrig-label">{label}</span>
        {picked.length > 0
          ? <span className="pv-ftrig-value">{picked.length === 1 ? names[0] : m.selectedCount(picked.length, (n) => numberFormat(locale).format(n))}</span>
          : placeholder && <span className="pv-ftrig-value pv-ftrig-placeholder">{placeholder}</span>}
        <IChevronDown size={14} className="pv-ftrig-caret" />
      </button>
      <Popover open={pop.open} align={align} label={label} className="pv-fpanel">
        {searchable && (
          <div className="pv-fpanel-search">
            <SearchInput icon label={m.searchIn(label)} value={q} onChange={setQ} placeholder={m.search} autoFocus />
          </div>
        )}
        <div className="pv-fpanel-list" role="listbox" aria-multiselectable={props.multiple || undefined} aria-label={label}>
          {shown.map((o) => {
            const on = picked.includes(o.value);
            return (
              <button key={o.value} type="button" role="option" aria-selected={on} disabled={o.disabled} className={cx('pv-popover-item', 'pv-fopt', on && 'pv-on')} onClick={() => pick(o.value)}>
                <span className="pv-fopt-check" aria-hidden="true">{on && <ICheck size={13} />}</span>
                <span className="pv-fopt-label">{o.label}</span>
                {o.count !== undefined && <span className="pv-fopt-count">{o.count}</span>}
              </button>
            );
          })}
          {!shown.length && <div className="pv-fpanel-empty">{m.noMatches}</div>}
        </div>
        {picked.length > 0 && (<><PopoverSeparator /><button type="button" className="pv-popover-item pv-fpanel-clear" onClick={clear}>{m.clear}</button></>)}
      </Popover>
    </PopoverAnchor>
  );
}

/** Tabs that filter (All · Active · Archived), with optional counts: a SegmentedControl for a FilterBar. */
export function FilterSegment<T extends string | number>({ label, value, onChange, options, className }: {
  label: string; value: T; onChange: (value: T) => void; options: SegmentOption<T>[]; className?: string;
}) {
  return <SegmentedControl label={label} value={value} onChange={onChange} options={options} className={cx('pv-fseg', className)} />;
}

/** An on/off filter as a pressable chip ("Removed too", "Only errors"). */
export function FilterToggle({ label, value, onChange, className }: { label: ReactNode; value: boolean; onChange: (value: boolean) => void; className?: string }) {
  return (
    <button type="button" className={cx('pv-ftrig', value && 'pv-set', className)} aria-pressed={value} onClick={() => onChange(!value)}>
      <span className="pv-ftoggle-box" aria-hidden="true">{value && <ICheck size={11} />}</span>{label}
    </button>
  );
}

/**
 * A date range filter. Shortcuts (Last 7 days…) keep their id in the value, so a saved link still means "the
 * last 7 days" tomorrow; a custom pick is `YYYY-MM-DD..YYYY-MM-DD`. null is all time.
 */
export function FilterDateRange({ label: ownLabel, value, onChange, presets = filterRangePresets, allTime: ownAllTime, initial = null, today: todayProp, min, max, steppers, align, months = 2, className }: {
  label?: string;
  /** A useFilters `filter.range()` value. */
  value: string | null;
  onChange: (value: string | null) => void;
  presets?: RangePreset[];
  /** The label for no range, and the Clear button. `false` removes the option (a range is required). */
  allTime?: string | false;
  /** The value the page starts on (useFilters' initial). The trigger is highlighted only when the value differs. */
  initial?: string | null;
  today?: ISODate;
  /** The first and last day that can be picked. Give `max` today's date for things that have already happened. */
  min?: ISODate;
  max?: ISODate;
  /** Arrows on both sides that go one range back or forward. Off while there is no range. */
  steppers?: boolean;
  align?: 'start' | 'end';
  months?: 1 | 2;
  className?: string;
}) {
  const pop = usePopover();
  const { locale, messages: m } = useUI();
  const label = ownLabel ?? m.date;
  const allTime = ownAllTime ?? m.allTime;
  const today = todayProp ?? todayISO();
  const range = resolveRange(value, today, presets);
  const preset = presets.find((p) => p.id === value);
  const text = preset ? presetLabel(preset.label, m) : range ? formatRange(range, { locale }) : allTime || m.pickDates;
  const set = (r: DateRange) => onChange(rangeValue(r, today, presets));
  const field = (
    <PopoverAnchor anchor={pop.anchor} className={className}>
      <button type="button" className={cx('pv-ftrig', value !== initial && 'pv-set')} aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <span className="pv-ftrig-label">{label}</span>
        <span className="pv-ftrig-value">{text}</span>
        <IChevronDown size={14} className="pv-ftrig-caret" />
      </button>
      <Popover open={pop.open} align={align} label={label} className="pv-fpanel pv-fpanel-cal">
        <Calendar mode="range" value={range} months={months} min={min} max={max} today={today} label={label} presets={presets}
          onChange={(r) => { if (r) set(r); else onChange(null); pop.setOpen(false); }}
          footer={allTime && value ? <Button variant="ghost" size="sm" onClick={() => { onChange(null); pop.setOpen(false); }}>{allTime}</Button> : undefined} />
      </Popover>
    </PopoverAnchor>
  );
  return steppers ? <RangeSteps range={range} onStep={set} min={min} max={max}>{field}</RangeSteps> : field;
}

/** A list of typed values (event types, paths, tags): type and press Enter to add one; suggestions to click. */
export function FilterTokens({ label, value, onChange, suggestions = [], placeholder, align, className }: {
  label: string; value: string[]; onChange: (value: string[]) => void;
  suggestions?: string[]; placeholder?: string; align?: 'start' | 'end'; className?: string;
}) {
  const pop = usePopover();
  const m = useMessages();
  const [draft, setDraft] = useState('');
  const add = (v: string) => {
    const parts = [...new Set(v.split(',').map((x) => x.trim()))].filter((x) => x && !value.includes(x));
    if (parts.length) onChange([...value, ...parts]);
    setDraft('');
  };
  const submit = (e: FormEvent) => { e.preventDefault(); add(draft); };
  const offered = matching(suggestions.filter((s) => !value.includes(s)), draft, (s) => s).slice(0, 8);
  return (
    <PopoverAnchor anchor={pop.anchor} className={className}>
      <button type="button" className={cx('pv-ftrig', value.length > 0 && 'pv-set')} aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <span className="pv-ftrig-label">{label}</span>
        {value.length > 0 && <span className="pv-ftrig-value">{value.length === 1 ? value[0] : `${value[0]} +${value.length - 1}`}</span>}
        <IChevronDown size={14} className="pv-ftrig-caret" />
      </button>
      <Popover open={pop.open} align={align} label={label} className="pv-fpanel" onSubmit={submit}>
        <input className="pv-in pv-sm" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder ?? m.typeAndEnter} aria-label={label} autoFocus />
        {value.length > 0 && (
          <div className="pv-ftoken-list">
            {value.map((v) => (
              <span key={v} className="pv-fchip">
                <span className="pv-fchip-value">{v}</span>
                <button type="button" aria-label={m.removeItem(v)} onClick={() => onChange(value.filter((x) => x !== v))}><IX size={12} /></button>
              </span>
            ))}
          </div>
        )}
        {offered.length > 0 && (
          <div className="pv-fpanel-list">
            {offered.map((s) => <button key={s} type="button" className="pv-popover-item pv-fopt" onClick={() => add(s)}><IPlus size={13} />{s}</button>)}
          </div>
        )}
      </Popover>
    </PopoverAnchor>
  );
}

export interface AddFilterField { key: string; label: string; options?: FilterOption[]; placeholder?: string }

/**
 * "+ Add filter" for pages with many possible filters: pick a field, then a value (from its options, or
 * typed). Pair it with ActiveFilters, which shows what was added.
 */
export function AddFilter({ fields, onAdd, label: ownLabel, align, className }: {
  fields: AddFilterField[]; onAdd: (key: string, value: string) => void; label?: string; align?: 'start' | 'end'; className?: string;
}) {
  const pop = usePopover();
  const m = useMessages();
  const label = ownLabel ?? m.addFilter;
  const [field, setField] = useState<AddFilterField | null>(null);
  const [q, setQ] = useState('');
  const open = (o: boolean) => { pop.setOpen(o); setField(null); setQ(''); };
  const done = (v: string) => { if (field && v.trim()) onAdd(field.key, v.trim()); open(false); };
  const opts = field?.options && matching(field.options, q, optionText);
  return (
    <PopoverAnchor anchor={pop.anchor} className={className}>
      <button type="button" className="pv-ftrig pv-fadd-trig" aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => open(!pop.open)}>
        <IPlus size={14} />{label}
      </button>
      <Popover open={pop.open} align={align} label={field ? field.label : label} className="pv-fpanel"
        onSubmit={field && !field.options ? (e) => { e.preventDefault(); done(q); } : undefined}>
        {!field && (
          <div className="pv-fpanel-list">
            {fields.map((f) => <button key={f.key} type="button" className="pv-popover-item pv-fopt" onClick={() => setField(f)}>{f.label}</button>)}
          </div>
        )}
        {field && (
          <>
            <div className="pv-fpanel-head">
              <button type="button" className="pv-fpanel-back" onClick={() => { setField(null); setQ(''); }} aria-label={m.backToFields}>‹</button>
              <span>{field.label}</span>
            </div>
            {field.options ? (
              <>
                {field.options.length > 8 && <div className="pv-fpanel-search"><SearchInput icon label={m.searchIn(field.label)} value={q} onChange={setQ} placeholder={m.search} autoFocus /></div>}
                <div className="pv-fpanel-list">
                  {opts!.map((o) => (
                    <button key={o.value} type="button" className="pv-popover-item pv-fopt" onClick={() => done(o.value)}>
                      <span className="pv-fopt-label">{o.label}</span>{o.count !== undefined && <span className="pv-fopt-count">{o.count}</span>}
                    </button>
                  ))}
                  {!opts!.length && <div className="pv-fpanel-empty">{m.noMatches}</div>}
                </div>
              </>
            ) : (
              <>
                <input className="pv-in pv-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder={field.placeholder ?? m.value} aria-label={field.label} autoFocus />
                <Button type="submit" size="sm">{m.add}</Button>
              </>
            )}
          </>
        )}
      </Popover>
    </PopoverAnchor>
  );
}

// ---------- applied filters ----------

export interface FilterChip { key: string; label: ReactNode; value?: ReactNode; onRemove: () => void }

/**
 * Applied filters as removable chips, with Clear all and an optional result summary ("24 of 310 events").
 * Build chips by hand, or from useFilters with `filterChips`. Renders nothing when there are no chips and no summary.
 */
export function ActiveFilters({ chips, onClear, summary, clearLabel, className }: {
  chips: FilterChip[]; onClear?: () => void; summary?: ReactNode; clearLabel?: string; className?: string;
}) {
  const m = useMessages();
  if (!chips.length && !summary) return null;
  return (
    <div className={cx('pv-factive', className)} data-pv="active-filters">
      {chips.length > 0 && (
        <ul className="pv-factive-list" aria-label={m.appliedFilters}>
          {chips.map((c, i) => (
            <li key={`${c.key}-${i}`} className="pv-fchip">
              <span className="pv-fchip-label">{c.label}</span>
              {c.value !== undefined && <span className="pv-fchip-value">{c.value}</span>}
              <button type="button" aria-label={m.removeFilter(`${textOf(c.label)}${c.value !== undefined ? ` ${textOf(c.value)}` : ''}`)} onClick={c.onRemove}><IX size={12} /></button>
            </li>
          ))}
        </ul>
      )}
      {chips.length > 1 && onClear && <button type="button" className="pv-factive-clear" onClick={onClear}>{clearLabel ?? m.clearAll}</button>}
      {summary && <span className="pv-factive-summary">{summary}</span>}
    </div>
  );
}

/**
 * Chips for ActiveFilters from useFilters: `describe` names each field and formats its value (return null to
 * leave a field out, e.g. one shown as tabs).
 */
export function filterChips<K extends string>(
  f: { active: ActiveFilter<K>[]; remove: (key: K, value?: string) => void },
  describe: Partial<Record<K, { label: ReactNode; format?: (value: string) => ReactNode } | null>>,
): FilterChip[] {
  const chips: FilterChip[] = [];
  for (const a of f.active) {
    const d = describe[a.key];
    if (!d) continue;
    chips.push({ key: a.key, label: d.label, value: d.format ? d.format(a.value) : a.value, onRemove: () => f.remove(a.key, a.value) });
  }
  return chips;
}

type FilterEmptyOwn = { title?: ReactNode; onClear: () => void; children?: ReactNode; clearLabel?: string };
/** The empty state for a filtered list with no results, with a Clear filters button. */
export function FilterEmpty({ title, onClear, children, clearLabel, ...rest }: FilterEmptyOwn & RootProps<'div', FilterEmptyOwn>) {
  const m = useMessages();
  return (
    <Empty {...rest} icon={<IFunnel size={18} />} title={title ?? m.nothingMatchesFilters} action={<Button variant="secondary" size="sm" onClick={onClear}>{clearLabel ?? m.clearFilters}</Button>}>
      {children ?? m.widenFilters}
    </Empty>
  );
}

/**
 * A Views menu for a filter bar: the saved views (pick one to apply it; the matching one is ticked), "Save
 * current filters…" and deleting the view in use. State comes from useSavedViews. Put it in FilterBar's actions.
 */
export function SavedViews({ views, label: ownLabel, align = 'end', className }: { views: SavedViewsState; label?: string; align?: 'start' | 'end'; className?: string }) {
  const pop = usePopover();
  const m = useMessages();
  const label = ownLabel ?? m.views;
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const open = (o: boolean) => { pop.setOpen(o); setNaming(false); setName(''); };
  const cur = views.current;
  return (
    <PopoverAnchor anchor={pop.anchor} className={className}>
      <button type="button" className={cx('pv-ftrig', cur && 'pv-set')} aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => open(!pop.open)}>
        <span className="pv-ftrig-label">{label}</span>
        {cur && <span className="pv-ftrig-value">{cur.name}</span>}
        <IChevronDown size={14} className="pv-ftrig-caret" />
      </button>
      <Popover open={pop.open} align={align} label={naming ? m.saveView : label} className="pv-fpanel"
        onSubmit={naming ? (e) => { e.preventDefault(); if (name.trim()) { views.saveCurrent(name); open(false); } } : undefined}>
        {naming ? (
          <>
            <input className="pv-in pv-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder={m.viewName} aria-label={m.viewName} autoFocus maxLength={60} />
            <Button type="submit" size="sm" disabled={!name.trim()}>{m.saveView}</Button>
          </>
        ) : (
          <>
            <div className="pv-fpanel-list">
              {views.views.map((v) => (
                <button key={v.id} type="button" className={cx('pv-popover-item pv-fopt', cur?.id === v.id && 'pv-on')} aria-pressed={cur?.id === v.id} onClick={() => { views.apply(v.id); open(false); }}>
                  <span className="pv-fopt-check" aria-hidden="true">{cur?.id === v.id && <ICheck size={14} />}</span>
                  <span className="pv-fopt-label">{v.name}</span>
                </button>
              ))}
              {!views.views.length && <div className="pv-fpanel-empty">{m.noViews}</div>}
            </div>
            <PopoverSeparator />
            <div className="pv-fpanel-list">
              <button type="button" className="pv-popover-item pv-fopt" disabled={!views.isFiltered || !!cur} onClick={() => setNaming(true)}>
                <span className="pv-fopt-check" aria-hidden="true"><IPlus size={14} /></span><span className="pv-fopt-label">{m.saveFilters}</span>
              </button>
              {cur && (
                <button type="button" className="pv-popover-item pv-fopt pv-fopt-danger" onClick={() => { views.remove(cur.id); open(false); }}>
                  <span className="pv-fopt-check" aria-hidden="true"><ITrash size={14} /></span><span className="pv-fopt-label">{m.deleteView(cur.name)}</span>
                </button>
              )}
            </div>
          </>
        )}
      </Popover>
    </PopoverAnchor>
  );
}
