import { Combobox as Base } from '@base-ui/react/combobox';
import { useRef, useState, type FocusEvent, type ReactNode, type Ref } from 'react';
import { IChevronDown, IX } from '../icons.js';
import { ComboboxPopup, useMatches } from '../internal/ComboboxPopup.js';
import { useMergedRefs } from '../internal/props.js';
import { cx, useMessages } from '../ui-context.js';
import type { ComboboxAction, ComboboxOption } from './Combobox.js';
import { Field, splitField, type FieldShellProps } from './form.js';

export interface MultiComboboxProps<T extends string = string> {
  /** The picked values, in the order they show. */
  value: readonly T[];
  onChange: (value: T[]) => void;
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
  /** Entries at the end of the list, e.g. "Add …" for a value that isn't there yet. */
  actions?: readonly ComboboxAction[];
  /** The options behind `value` that `options` may not hold (server search), so their chips can show a label. */
  selectedOptions?: readonly ComboboxOption<T>[];
  /** Shown while nothing is picked. */
  placeholder?: string;
  /** Shown when nothing matches. */
  empty?: ReactNode;
  size?: 'sm' | 'md';
  disabled?: boolean;
  /** Accessible name when no Field labels it. */
  label?: string;
  /** Submits every value under this name with a form. */
  name?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

const KEY = 'option:';

/**
 * A field that takes several options out of many: the groups of an invitation, the people on a project. Each pick is a chip
 * in the field; the list stays open for the next one, and picking an option again takes it out. Typing finds options
 * as in Combobox. Backspace removes the last chip, the left arrow moves onto the chips. For a filter use FilterSelect.
 */
export function MultiCombobox<T extends string = string>({
  value, onChange, options, onQuery, loading, onLoadMore, total, actions = [], selectedOptions, placeholder, empty, size, disabled, label, name, className, ref, onBlur, id, ...aria
}: MultiComboboxProps<T>) {
  const m = useMessages();
  const input = useRef<HTMLInputElement>(null);
  const refs = useMergedRefs<HTMLInputElement>(input, ref);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const typed = query.trim();
  const matches = useMatches({ options, typed, onQuery, loading, onLoadMore, total });
  const labelOf = (v: T) => (options.find((o) => o.value === v) ?? selectedOptions?.find((o) => o.value === v))?.label ?? v;

  const change = (next: string) => {
    if (next === query) return;
    setQuery(next);
    matches.reset();
    onQuery?.(next.trim());
  };
  const toggle = (next: boolean) => {
    if (next === open) return;
    setOpen(next);
    if (!next) setQuery('');
    else { matches.reset(); if (!query) onQuery?.(''); }
  };
  const take = (keys: string[]) => {
    const special = keys.find((k) => !k.startsWith(KEY));
    if (special === 'more') return matches.showMore();
    if (special) { const action = actions[Number(special.slice(7))]; toggle(false); return action?.onSelect(typed); }
    onChange(keys.map((k) => k.slice(KEY.length) as T));
    // The next search starts afresh.
    change('');
  };

  return (
    <Base.Root<string, true>
      multiple open={open}
      // Base UI closes the list after a pick that was searched for; here it stays for the next one.
      onOpenChange={(next, details) => { if (details.reason !== 'item-press') toggle(next); }}
      disabled={disabled} filter={null} autoHighlight
      value={value.map((v) => KEY + v)} onValueChange={(keys, details) => { if (keys.some((k) => !k.startsWith(KEY))) details.cancel(); take(keys); }}
      inputValue={query} onInputValueChange={(next, details) => { if (details.reason === 'input-change' || details.reason === 'input-clear') change(next); }}
    >
      <Base.InputGroup ref={box} className={cx('pv-in-group pv-multi-combobox', size && `pv-${size}`, className)} data-pv="multi-combobox" data-disabled={disabled ? '' : undefined}>
        <Base.Chips className="pv-multi-combobox-chips" data-part="chips">
          {value.map((v) => (
            <Base.Chip key={v} className="pv-chip pv-multi-combobox-chip" data-part="chip" aria-label={labelOf(v)}>
              <span className="pv-trunc">{labelOf(v)}</span>
              {!disabled && <Base.ChipRemove aria-label={m.removeItem(labelOf(v))}><IX size={12} /></Base.ChipRemove>}
            </Base.Chip>
          ))}
          <Base.Input {...aria} id={id} ref={refs} className="pv-in" placeholder={value.length ? undefined : placeholder} aria-label={label}
            onKeyDown={(e) => {
              if (e.key === 'Tab') toggle(false);
              // Base UI would take Escape to remove every pick of a closed field; here it belongs to the dialog around it.
              else if (e.key === 'Escape' && !open) e.preventBaseUIHandler();
            }}
            onBlur={(e) => { setQuery(''); onBlur?.(e); }} />
        </Base.Chips>
        <Base.Trigger type="button" className="pv-combobox-btn" data-part="trigger" tabIndex={-1} aria-label={m.showOptions}><IChevronDown size={14} /></Base.Trigger>
      </Base.InputGroup>
      {name && value.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
      <ComboboxPopup box={box} open={open} matches={matches} actions={actions} isPicked={(v) => value.includes(v)} typed={typed} loading={loading} empty={empty} />
    </Base.Root>
  );
}

/** A Field around a MultiCombobox. */
export function MultiComboboxField<T extends string = string>(props: FieldShellProps & Omit<MultiComboboxProps<T>, keyof FieldShellProps>) {
  const [field, combobox] = splitField(props);
  return <Field {...field} control={(wiring) => <MultiCombobox<T> {...(combobox as unknown as MultiComboboxProps<T>)} {...wiring} />} />;
}
