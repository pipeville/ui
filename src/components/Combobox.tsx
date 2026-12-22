import { Combobox as Base } from '@base-ui/react/combobox';
import { useEffect, useMemo, useRef, useState, type FocusEvent, type ReactNode, type Ref } from 'react';
import { ICheck, IChevronDown, IX } from '../icons.js';
import { numberFormat } from '../internal/format.js';
import { useLayer } from '../internal/layer.js';
import { useMergedRefs } from '../internal/props.js';
import { foldText, matchesWords } from '../internal/search.js';
import { cx, useUI } from '../provider.js';
import { Spinner } from './feedback.js';
import { Field, inputClasses, splitField, type FieldShellProps, type InputVariant } from './form.js';

export interface ComboboxOption<T extends string = string> {
  value: T;
  /** What the field shows once picked, and what typing is matched against. */
  label: string;
  /** Quieter text beside the label: a code, a tax number, an amount. Typing matches it when it is a string. */
  hint?: ReactNode;
  /** Heading this option stands under. Options of one group are kept together, in the order given. */
  group?: string;
  /** More words that find it: an old name, an abbreviation. */
  keywords?: string;
  disabled?: boolean;
}

/** An entry under the options that does something else with what was typed: "Add a contractor". */
export interface ComboboxAction {
  label: ReactNode | ((query: string) => ReactNode);
  icon?: ReactNode;
  onSelect: (query: string) => void;
}

export interface ComboboxProps<T extends string = string> {
  value: T | null;
  onChange: (value: T | null, option: ComboboxOption<T> | null) => void;
  options: readonly ComboboxOption<T>[];
  /**
   * Search on the server: called with the text as it is typed, and with '' when the list opens. The options are then
   * shown as given, not filtered here.
   */
  onQuery?: (query: string) => void;
  /** More options are on their way. */
  loading?: boolean;
  /** Adds "Show more" under the options. */
  onLoadMore?: () => void;
  /** How many options there are in all, for "Show more (20 of 312)". */
  total?: number;
  /** Recent picks, shown first while nothing is typed. You keep them: values of `options`, or whole options. */
  recent?: readonly (T | ComboboxOption<T>)[];
  /** Entries at the end of the list, e.g. "Add …". */
  actions?: readonly ComboboxAction[];
  /** The option behind `value` when `options` may not hold it (server search), so the field can show its label. */
  selectedOption?: ComboboxOption<T> | null;
  /** The field's text for the picked option. Default: its label. */
  renderValue?: (option: ComboboxOption<T>) => string;
  /** Adds a clear button; emptying the text and leaving clears too. */
  clearable?: boolean;
  size?: 'sm' | 'md';
  /** `cell`: borderless, for a table cell. */
  variant?: InputVariant;
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: ReactNode;
  disabled?: boolean;
  /** Accessible name when no Field labels it. */
  label?: string;
  /** Submits the value under this name with a form. */
  name?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

/** Options drawn at once; "Show more" adds as many again. */
const PAGE = 100;

/** Runs of options with the same group, groups in order of first appearance. */
function grouped<T extends string>(options: readonly ComboboxOption<T>[]) {
  const groups = new Map<string, ComboboxOption<T>[]>();
  for (const o of options) {
    const key = o.group ?? '';
    const list = groups.get(key);
    if (list) list.push(o); else groups.set(key, [o]);
  }
  return [...groups];
}

/**
 * A field that finds one option out of many by typing: contractors, accounts, countries. Every word typed must
 * appear in the option, in any order, whatever the case and accents ("lodz" finds "Łódź"). Arrows move, Enter picks,
 * Escape closes, Tab leaves without picking. For a handful of options use Select.
 */
export function Combobox<T extends string = string>({
  value, onChange, options, onQuery, loading, onLoadMore, total, recent, actions = [], selectedOption, renderValue, clearable, size, variant,
  placeholder, empty, disabled, label, name, className, ref, onBlur, id, ...aria
}: ComboboxProps<T>) {
  const { locale, messages: m } = useUI();
  const layer = useLayer();
  const input = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(input, ref);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const justOpened = useRef(false);
  /** The text being typed; null while the field shows the picked option. */
  const [query, setQuery] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);

  const picked = useMemo(
    () => (value === null ? null : options.find((o) => o.value === value) ?? (selectedOption?.value === value ? selectedOption : null)),
    [options, value, selectedOption],
  );
  const text = picked ? (renderValue ? renderValue(picked) : picked.label) : value ?? '';
  const typed = query?.trim() ?? '';

  const index = useMemo(() => options.map((o) => foldText([o.label, typeof o.hint === 'string' ? o.hint : '', o.keywords ?? ''].join(' '))), [options]);
  const found = useMemo(() => (onQuery || !typed ? options : options.filter((_, i) => matchesWords(index[i]!, typed))), [options, index, onQuery, typed]);
  // The picked option is always drawn, so the list can open on it.
  const at = typed ? -1 : found.findIndex((o) => o.value === value);
  const shown = found.slice(0, Math.max(limit, at + 1));
  const recents = typed ? [] : (recent ?? []).flatMap((r) => (typeof r === 'string' ? options.find((o) => o.value === r) ?? [] : [r]));
  const hidden = found.length - shown.length;
  const more = hidden > 0 || (!!onLoadMore && !loading && (total === undefined ? found.length > 0 : found.length < total));
  const all = Math.max(total ?? 0, found.length);

  // Base UI's hidden buttons that close the list for touch screen readers have a fixed English name.
  const nameDismiss = (el: HTMLElement | null) => el?.querySelectorAll('span[aria-label="Dismiss"]').forEach((b) => b.setAttribute('aria-label', m.close));
  useEffect(() => {
    const el = box.current;
    if (!open || !el) return;
    nameDismiss(el);
    const watch = new MutationObserver(() => nameDismiss(el));
    watch.observe(el, { childList: true });
    return () => watch.disconnect();
  });

  const change = (next: string) => { setQuery(next); setLimit(PAGE); onQuery?.(next.trim()); };
  const toggle = (next: boolean) => {
    if (next === open) return;
    setOpen(next);
    if (next) { setLimit(PAGE); if (query === null) { onQuery?.(''); input.current?.select(); justOpened.current = true; } } else setQuery(null);
  };
  const pick = (option: ComboboxOption<T>) => {
    if (option.value !== value) onChange(option.value, option);
    toggle(false);
  };
  const clear = () => { setQuery(null); onChange(null, null); input.current?.focus(); };
  const run = (key: string) => {
    if (key === 'more') { if (hidden > 0) setLimit(limit + PAGE); else onLoadMore?.(); return; }
    if (key.startsWith('action:')) { const action = actions[Number(key.slice(7))]; toggle(false); action?.onSelect(typed); return; }
    const list = key.startsWith('recent:') ? recents : found;
    const option = list.find((o) => o.value === key.slice(7));
    if (option) pick(option);
  };

  const item = (o: ComboboxOption<T>, kind: 'recent' | 'option') => (
    <Base.Item key={o.value} value={`${kind}:${o.value}`} disabled={o.disabled} className="pv-combobox-item" data-part="option">
      <span className="pv-combobox-check" aria-hidden="true">{o.value === value && <ICheck size={14} />}</span>
      <span className="pv-combobox-label" title={o.label}>{o.label}</span>
      {o.hint != null && <span className="pv-combobox-hint" data-part="hint">{o.hint}</span>}
    </Base.Item>
  );
  const heading = (title: string) => <Base.GroupLabel className="pv-combobox-group" data-part="group">{title}</Base.GroupLabel>;
  const format = (n: number) => numberFormat(locale).format(n);

  return (
    <Base.Root<string>
      open={open} onOpenChange={toggle} disabled={disabled} filter={null} autoHighlight
      value={value === null ? null : `option:${value}`}
      onValueChange={(key, details) => { if (key !== null && details.reason === 'item-press') { if (key === 'more') details.cancel(); run(key); } }}
      inputValue={query ?? text}
      onInputValueChange={(next, details) => { if (details.reason === 'input-change' || details.reason === 'input-clear') change(next); }}
    >
      <Base.InputGroup ref={box} className={cx('pv-combobox', className)} data-pv="combobox" data-clearable={clearable && value !== null && !disabled ? '' : undefined}>
        <Base.Input {...aria} id={id} ref={refs} className={cx('pv-in', inputClasses(size, variant))} placeholder={placeholder} aria-label={label}
          title={query === null && text ? text : undefined}
          // The click that opens the list also puts the cursor somewhere: select again, so typing replaces the pick.
          onClick={() => { if (justOpened.current) requestAnimationFrame(() => input.current?.select()); justOpened.current = false; }}
          onKeyDown={(e) => {
            justOpened.current = false;
            if (e.key === 'Tab') toggle(false);
            // Base UI would take Escape to empty a closed field; here it belongs to the dialog around it.
            else if (e.key === 'Escape' && !open) e.preventBaseUIHandler();
          }}
          onBlur={(e) => { if (clearable && query === '' && value !== null) onChange(null, null); setQuery(null); onBlur?.(e); }} />
        {clearable && value !== null && !disabled && (
          <button type="button" className="pv-combobox-btn pv-combobox-clear" data-part="clear" tabIndex={-1} aria-label={m.clear}
            onMouseDown={(e) => e.preventDefault()} onClick={clear}><IX size={13} /></button>
        )}
        <Base.Trigger type="button" className="pv-combobox-btn" data-part="trigger" tabIndex={-1} aria-label={m.showOptions}><IChevronDown size={14} /></Base.Trigger>
      </Base.InputGroup>
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      <Base.Portal container={layer ?? undefined}>
        <Base.Positioner ref={nameDismiss} className="pv-popover-positioner" side="bottom" align="start" sideOffset={4} collisionPadding={8} positionMethod="fixed">
          <Base.Popup className="pv-popover pv-combobox-pop" data-pv="combobox-list">
            <Base.List className="pv-combobox-list">
              {recents.length > 0 && <Base.Group>{heading(m.recent)}{recents.map((o) => item(o, 'recent'))}</Base.Group>}
              {grouped(shown).map(([title, list]) => (
                <Base.Group key={title} className={recents.length > 0 ? 'pv-combobox-rest' : undefined}>
                  {title && heading(title)}
                  {list.map((o) => item(o, 'option'))}
                </Base.Group>
              ))}
              {more && (
                <Base.Item value="more" className="pv-combobox-item pv-combobox-more" data-part="more">
                  {all > shown.length ? m.showMoreOf(shown.length, all, format) : m.showMore}
                </Base.Item>
              )}
              {actions.length > 0 && (
                <Base.Group className="pv-combobox-actions">
                  {actions.map((a, i) => (
                    <Base.Item key={i} value={`action:${i}`} className="pv-combobox-item" data-part="action">
                      <span className="pv-combobox-check" aria-hidden="true">{a.icon}</span>
                      <span className="pv-combobox-label">{typeof a.label === 'function' ? a.label(typed) : a.label}</span>
                    </Base.Item>
                  ))}
                </Base.Group>
              )}
            </Base.List>
            <Base.Status className="pv-combobox-status">
              {loading ? <><Spinner /> {m.loading}</> : found.length === 0 ? empty ?? (typed ? m.noMatchesFor(typed) : m.noMatches) : null}
            </Base.Status>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}

/** A Field around a Combobox. */
export function ComboboxField<T extends string = string>(props: FieldShellProps & Omit<ComboboxProps<T>, keyof FieldShellProps>) {
  const [field, combobox] = splitField(props);
  return <Field {...field} control={(wiring) => <Combobox<T> {...(combobox as unknown as ComboboxProps<T>)} {...wiring} />} />;
}
