import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ISearch } from '../icons.js';
import { Modal } from '../internal/Modal.js';
import { UILink, useMessages } from '../provider.js';

export interface PaletteItem {
  /** Where the item goes (through the app's link component). Give `href` or `onSelect`. */
  href?: string;
  /** Runs instead of following a link, e.g. "New monitor" or "Refresh data". The palette closes first. */
  onSelect?: () => void;
  /** Leading icon or mark. */
  icon?: ReactNode;
  label: string;
  /** Secondary text after the label; also searched. */
  sub?: string;
  /** Right-hand tag, e.g. "User" or "Go to". */
  kind?: string;
  /** More words to match that are not shown, e.g. "dark light" for a theme switch. */
  keywords?: string;
}

/**
 * ⌘K-style quick-jump dialog. Filters `items` by label, sub and keywords; arrow keys move; Enter follows the
 * link through the app's link component (UIProvider) or runs the item's action; Escape or a backdrop click closes.
 * Sits on the same Base UI modal as Dialog, so focus is trapped and returns where it was.
 */
export function CommandPalette({ items, onClose, loading, placeholder, label: ownLabel, limit = 20, initialLimit = 12, empty }: {
  items: PaletteItem[];
  onClose: () => void;
  /** Shows "Loading…" instead of "No matches" while more items are coming. */
  loading?: boolean;
  placeholder?: string;
  label?: string;
  /** Most results shown while searching. */
  limit?: number;
  /** Most results shown before typing. */
  initialLimit?: number;
  /** Replaces the "No matches" text; gets the query. */
  empty?: (query: string) => ReactNode;
}) {
  const m = useMessages();
  const label = ownLabel ?? m.search;
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items.slice(0, initialLimit);
    // Every typed word must appear in the label, sub or keywords.
    const words = t.split(/\s+/);
    return items.filter((h) => { const hay = `${h.label} ${h.sub ?? ''} ${h.keywords ?? ''}`.toLowerCase(); return words.every((w) => hay.includes(w)); }).slice(0, limit);
  }, [q, items, limit, initialLimit]);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  const go = () => list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
  return (
    <Modal part="command-palette" className="pv-wide palette" label={label} onClose={onClose}>
      <div className="pv-palette-head">
        <ISearch size={16} />
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} placeholder={placeholder ?? m.searchPlaceholder} aria-label={label}
          role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={hits[sel] ? `${listId}-${sel}` : undefined}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            else if (e.key === 'Enter') { e.preventDefault(); go(); }
          }} />
        <kbd>esc</kbd>
      </div>
      <div className="pv-palette-list" role="listbox" id={listId} ref={list}>
        {hits.map((h, i) => {
          const body = (
            <>
              {h.icon && <span className="pv-palette-icon">{h.icon}</span>}
              <span className="pv-grow pv-trunc"><span className="pv-medium">{h.label}</span>{h.sub && <> <span className="pv-mut">{h.sub}</span></>}</span>
              {h.kind && <span className="pv-palette-kind">{h.kind}</span>}
            </>
          );
          const common = { role: 'option', id: `${listId}-${i}`, 'aria-selected': i === sel, onMouseEnter: () => setSel(i) } as const;
          return h.href ? (
            <UILink key={(h.kind ?? '') + h.href} href={h.href} {...common} onClick={onClose}>{body}</UILink>
          ) : (
            <button key={(h.kind ?? '') + h.label} type="button" tabIndex={-1} {...common} onClick={() => { onClose(); h.onSelect?.(); }}>{body}</button>
          );
        })}
        {!hits.length && <div className="pv-empty">{loading ? m.loading : empty ? empty(q) : <NoMatches text={m.noMatchesFor(q)} query={q} />}</div>}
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
