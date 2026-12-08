import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ISearch } from '../icons';
import { UILink } from '../provider';

export interface PaletteItem {
  href: string;
  label: string;
  /** Secondary text after the label; also searched. */
  sub?: string;
  /** Right-hand tag, e.g. "User" or "Go to". */
  kind?: string;
}

/**
 * ⌘K-style quick-jump dialog. Filters `items` by label and sub, arrow keys move, Enter follows the link
 * through the app's link component (UIProvider), Escape or a backdrop click closes.
 */
export function CommandPalette({ items, onClose, loading, placeholder = 'Search…', label = 'Search', limit = 20, initialLimit = 12, empty }: {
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
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items.slice(0, initialLimit);
    return items.filter((h) => h.label.toLowerCase().includes(t) || (h.sub ?? '').toLowerCase().includes(t)).slice(0, limit);
  }, [q, items, limit, initialLimit]);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  const go = () => list.current?.querySelector<HTMLAnchorElement>('[aria-selected="true"]')?.click();
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dialog wide palette" role="dialog" aria-modal="true" aria-label={label}>
        <div className="palette-head">
          <ISearch size={16} />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} placeholder={placeholder} aria-label={label}
            role="combobox" aria-expanded="true" aria-controls="pv-palette-list"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              else if (e.key === 'Enter') { e.preventDefault(); go(); }
            }} />
          <kbd>esc</kbd>
        </div>
        <div className="palette-list" role="listbox" id="pv-palette-list" ref={list}>
          {hits.map((h, i) => (
            <UILink key={(h.kind ?? '') + h.href} href={h.href} role="option" aria-selected={i === sel} onMouseEnter={() => setSel(i)} onClick={onClose}>
              <span className="grow trunc"><span className="medium">{h.label}</span>{h.sub && <> <span className="mut">{h.sub}</span></>}</span>
              {h.kind && <span className="palette-kind">{h.kind}</span>}
            </UILink>
          ))}
          {!hits.length && <div className="empty">{loading ? 'Loading…' : empty ? empty(q) : <span>No matches for <span className="mono">{q}</span></span>}</div>}
        </div>
      </div>
    </div>
  );
}
