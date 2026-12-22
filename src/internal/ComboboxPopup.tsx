import { Combobox as Base } from '@base-ui/react/combobox';
import { useEffect, useMemo, useState, type ReactNode, type RefObject } from 'react';
import type { ComboboxAction, ComboboxOption } from '../components/Combobox.js';
import { Spinner } from '../components/Spinner.js';
import { ICheck } from '../icons.js';
import { useMessages, useUI } from '../ui-context.js';
import { numberFormat } from './format.js';
import { useLayer } from './layer.js';
import { underTrigger } from './PopupLayer.js';
import { foldText, matchesWords } from './search.js';

// What Combobox and MultiCombobox share: which options show for what was typed, and the list they show in.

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

/** The options that match, and as many of them as are drawn (always the one at `value`, so the list can open on it). */
export function useMatches<T extends string>({ options, typed, onQuery, loading, onLoadMore, total, value }: {
  options: readonly ComboboxOption<T>[]; typed: string; onQuery?: (query: string) => void; loading?: boolean; onLoadMore?: () => void; total?: number; value?: T | null;
}) {
  const [limit, setLimit] = useState(PAGE);
  const index = useMemo(() => options.map((o) => foldText([o.label, typeof o.hint === 'string' ? o.hint : '', o.keywords ?? ''].join(' '))), [options]);
  const found = useMemo(() => (onQuery || !typed ? options : options.filter((_, i) => matchesWords(index[i]!, typed))), [options, index, onQuery, typed]);
  const at = typed ? -1 : found.findIndex((o) => o.value === value);
  const shown = found.slice(0, Math.max(limit, at + 1));
  const hidden = found.length - shown.length;
  return {
    found, shown,
    more: hidden > 0 || (!!onLoadMore && !loading && (total === undefined ? found.length > 0 : found.length < total)),
    all: Math.max(total ?? 0, found.length),
    showMore: () => { if (hidden > 0) setLimit(limit + PAGE); else onLoadMore?.(); },
    reset: () => setLimit(PAGE),
  };
}

/** Base UI's hidden buttons that close the list for touch screen readers have a fixed English name. */
function useDismissName(box: RefObject<HTMLElement | null>, open: boolean) {
  const m = useMessages();
  const name = (el: HTMLElement | null) => el?.querySelectorAll('span[aria-label="Dismiss"]').forEach((b) => b.setAttribute('aria-label', m.close));
  useEffect(() => {
    const el = box.current;
    if (!open || !el) return;
    name(el);
    const watch = new MutationObserver(() => name(el));
    watch.observe(el, { childList: true, subtree: true });
    return () => watch.disconnect();
  });
  return name;
}

/** The list under the field. Item values are keys: `option:…`, `recent:…`, `more` and `action:…`. */
export function ComboboxPopup<T extends string>({ box, open, matches, recents = [], actions = [], isPicked, typed, loading, empty }: {
  box: RefObject<HTMLElement | null>; open: boolean; matches: ReturnType<typeof useMatches<T>>; recents?: readonly ComboboxOption<T>[]; actions?: readonly ComboboxAction[];
  isPicked: (value: T) => boolean; typed: string; loading?: boolean; empty?: ReactNode;
}) {
  const { locale, messages: m } = useUI();
  const layer = useLayer();
  const nameDismiss = useDismissName(box, open);
  const { found, shown, more, all } = matches;
  const format = (n: number) => numberFormat(locale).format(n);
  const item = (o: ComboboxOption<T>, kind: 'recent' | 'option') => (
    <Base.Item key={o.value} value={`${kind}:${o.value}`} disabled={o.disabled} className="pv-combobox-item" data-part="option">
      <span className="pv-combobox-check" aria-hidden="true">{isPicked(o.value) && <ICheck size={14} />}</span>
      <span className="pv-combobox-label" title={o.label}>{o.label}</span>
      {o.hint != null && <span className="pv-combobox-hint" data-part="hint">{o.hint}</span>}
    </Base.Item>
  );
  const heading = (title: string) => <Base.GroupLabel className="pv-combobox-group" data-part="group">{title}</Base.GroupLabel>;
  return (
    <Base.Portal container={layer ?? undefined}>
      <Base.Positioner {...underTrigger} ref={nameDismiss} align="start" sideOffset={4}>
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
  );
}
