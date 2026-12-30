import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ISearch } from '../icons.js';
import { Modal } from '../internal/Modal.js';
import { matching } from '../internal/search.js';
import { UILink, useMessages } from '../ui-context.js';
import { Spinner } from './Spinner.js';

export interface PaletteItem {
  /** Tells apart two items that go to the same place under the same name. */
  id?: string;
  /** Where the item goes (through the app's link component). Give `href` or `onSelect`. */
  href?: string;
  /** Runs instead of following a link, e.g. "New monitor" or "Refresh data". The palette closes first. */
  onSelect?: () => void;
  /** Leading icon or mark. */
  icon?: ReactNode;
  /** A picture in the icon's place, 32px square: an <img>, an Avatar, a larger icon. */
  picture?: ReactNode;
  label: string;
  /** Secondary text after the label; also searched. */
  sub?: string;
  /** A second line under the label; also searched. */
  detail?: string;
  /** At the right end: a Pill, a StatusDot with a word. */
  status?: ReactNode;
  /** Right-hand tag, e.g. "User" or "Go to". */
  kind?: string;
  /** The heading it stands under. Groups follow the order of their first items. */
  group?: string;
  /** More words to match that are not shown, e.g. "dark light" for a theme switch. */
  keywords?: string;
}

const searched = (h: PaletteItem) => `${h.label} ${h.sub ?? ''} ${h.detail ?? ''} ${h.keywords ?? ''}`;

/** Items under their headings, those without one first in their own place. */
function byGroup(items: readonly PaletteItem[]) {
  const groups = new Map<string, PaletteItem[]>();
  for (const it of items) {
    const of = groups.get(it.group ?? '');
    if (of) of.push(it); else groups.set(it.group ?? '', [it]);
  }
  return [...groups];
}

/**
 * ⌘K-style quick-jump dialog. Filters `items` by label, sub, detail and keywords, or shows what your server found when
 * `onQuery` is set; arrow keys move; Enter follows the link through the app's link component (UIProvider) or runs the
 * item's action; Escape or a backdrop click closes. Sits on the same Base UI modal as Dialog, so focus is trapped and
 * returns where it was.
 */
export function CommandPalette({ items, onClose, onQuery, loading, placeholder, label: ownLabel, limit = 20, initialLimit = 12, groupNotes, empty }: {
  items: PaletteItem[];
  onClose: () => void;
  /** Searching is yours: called with the text on every keystroke, and every one of `items` is shown, unfiltered. */
  onQuery?: (query: string) => void;
  /** More items are coming: a spinner beside the text, and "Loading…" instead of "No matches". */
  loading?: boolean;
  placeholder?: string;
  label?: string;
  /** Most results shown while searching. Not with `onQuery`. */
  limit?: number;
  /** Most results shown before typing. Not with `onQuery`. */
  initialLimit?: number;
  /** A line under a group, by its heading: `{ Posts: '12 more in the list' }`. */
  groupNotes?: Record<string, ReactNode>;
  /** Replaces the "No matches" text; gets the query. */
  empty?: (query: string) => ReactNode;
}) {
  const m = useMessages();
  const label = ownLabel ?? m.search;
  const [q, setQ] = useState('');
  const [picked, setSel] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const own = !onQuery;
  const groups = useMemo(
    () => byGroup(!own ? items : q.trim() ? matching(items, q, searched).slice(0, limit) : items.slice(0, initialLimit)),
    [own, q, items, limit, initialLimit],
  );
  const count = groups.reduce((n, [, of]) => n + of.length, 0);
  // Fewer results may have come than there were.
  const sel = Math.max(0, Math.min(picked, count - 1));
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  const go = () => list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
  const option = (h: PaletteItem, i: number) => {
    const body = (
      <>
        {h.picture != null ? <span className="pv-palette-picture" data-part="picture">{h.picture}</span> : h.icon && <span className="pv-palette-icon">{h.icon}</span>}
        <span className="pv-grow pv-trunc">
          <span className="pv-medium">{h.label}</span>{h.sub && <> <span className="pv-mut">{h.sub}</span></>}
          {h.detail && <span className="pv-palette-detail" data-part="detail">{h.detail}</span>}
        </span>
        {h.status != null && <span className="pv-palette-status" data-part="status">{h.status}</span>}
        {h.kind && <span className="pv-palette-kind">{h.kind}</span>}
      </>
    );
    const common = { role: 'option', id: `${listId}-${i}`, 'aria-selected': i === sel, onMouseEnter: () => setSel(i) } as const;
    const key = h.id ?? `${h.kind ?? ''}${h.href ?? h.label}`;
    return h.href ? (
      <UILink key={key} href={h.href} {...common} onClick={onClose}>{body}</UILink>
    ) : (
      <button key={key} type="button" tabIndex={-1} {...common} onClick={() => { onClose(); h.onSelect?.(); }}>{body}</button>
    );
  };
  let at = 0;
  return (
    <Modal part="command-palette" className="pv-wide" label={label} onClose={onClose}>
      <div className="pv-palette-head">
        <ISearch size={16} />
        <input value={q} onChange={(e) => { setQ(e.target.value); setSel(0); onQuery?.(e.target.value); }} placeholder={placeholder ?? m.searchPlaceholder} aria-label={label}
          role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={count ? `${listId}-${sel}` : undefined}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel(Math.min(count - 1, sel + 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(Math.max(0, sel - 1)); }
            else if (e.key === 'Enter') { e.preventDefault(); go(); }
          }} />
        {loading && count > 0 && <Spinner label={m.loadingLabel} />}
        <kbd>esc</kbd>
      </div>
      <div className="pv-palette-list" role="listbox" id={listId} ref={list} aria-label={label}>
        {groups.map(([name, of]) => {
          const options = of.map((h) => option(h, at++));
          if (!name) return options;
          const id = `${listId}-g-${name}`;
          return (
            <div key={`group ${name}`} role="group" aria-labelledby={id} className="pv-palette-group" data-part="group">
              <div id={id} className="pv-palette-group-head">{name}</div>
              {options}
              {groupNotes?.[name] != null && <div className="pv-palette-note" data-part="note">{groupNotes[name]}</div>}
            </div>
          );
        })}
        {!count && <div className="pv-empty">{loading ? m.loading : empty ? empty(q) : <NoMatches text={m.noMatchesFor(q)} query={q} />}</div>}
      </div>
    </Modal>
  );
}

/** The message with the query set in mono, wherever the language puts it. */
function NoMatches({ text, query }: { text: string; query: string }) {
  const at = query ? text.indexOf(query) : -1;
  if (at < 0) return <span>{text}</span>;
  return <span>{text.slice(0, at)}<span className="pv-mono">{query}</span>{text.slice(at + query.length)}</span>;
}
