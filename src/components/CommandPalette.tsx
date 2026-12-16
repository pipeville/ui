import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ISearch } from '../icons.js';
import { UILink } from '../provider.js';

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
    // Every typed word must appear in the label, sub or keywords.
    const words = t.split(/\s+/);
    return items.filter((h) => { const hay = `${h.label} ${h.sub ?? ''} ${h.keywords ?? ''}`.toLowerCase(); return words.every((w) => hay.includes(w)); }).slice(0, limit);
  }, [q, items, limit, initialLimit]);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);
  const go = () => list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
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
          {hits.map((h, i) => {
            const body = (
              <>
                {h.icon && <span className="palette-icon">{h.icon}</span>}
                <span className="grow trunc"><span className="medium">{h.label}</span>{h.sub && <> <span className="mut">{h.sub}</span></>}</span>
                {h.kind && <span className="palette-kind">{h.kind}</span>}
              </>
            );
            const common = { role: 'option', 'aria-selected': i === sel, onMouseEnter: () => setSel(i) } as const;
            return h.href ? (
              <UILink key={(h.kind ?? '') + h.href} href={h.href} {...common} onClick={onClose}>{body}</UILink>
            ) : (
              <button key={(h.kind ?? '') + h.label} type="button" tabIndex={-1} {...common} onClick={() => { onClose(); h.onSelect?.(); }}>{body}</button>
            );
          })}
          {!hits.length && <div className="empty">{loading ? 'Loading…' : empty ? empty(q) : <span>No matches for <span className="mono">{q}</span></span>}</div>}
        </div>
      </div>
    </div>
  );
}
