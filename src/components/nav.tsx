import type { ReactNode } from 'react';
import { cx, UILink } from '../provider.js';
import { IChevronLeft, IChevronRight } from '../icons.js';
import type { RootProps } from '../internal/props.js';

export interface TabNavItem {
  href: string;
  label: ReactNode;
  /** The open tab. Set it yourself (from the path): the router's fuzzy matching is not used. */
  current?: boolean;
  /** A count or badge after the label, e.g. Services 12. */
  count?: ReactNode;
}

type TabNavOwn = {
  /** Accessible name of the <nav>. */
  label: string;
  items: TabNavItem[];
  /** No rule under the row: when the header above draws its own. */
  flush?: boolean;
  className?: string;
};
/**
 * A row of page tabs that are links (each tab its own address), underlined when open, as under a site's
 * or a host's header. For switching what one list shows in place, use SegmentedControl.
 */
export function TabNav({ label, items, flush, className, ...rest }: TabNavOwn & RootProps<'nav', TabNavOwn>) {
  return (
    <nav {...rest} aria-label={label} className={cx('pv-tab-nav', flush && 'pv-tab-nav-flush', className)}>
      {items.map((t) => (
        <UILink key={t.href} href={t.href} className="pv-tab-nav-item" aria-current={t.current ? 'page' : undefined}>
          {t.label}{t.count !== undefined && t.count !== null && t.count !== '' && <span className="pv-n">{t.count}</span>}
        </UILink>
      ))}
    </nav>
  );
}

/** Page numbers to show: the first, the last, and two either side of the current one, with gaps (null). */
export function pageWindow(page: number, pages: number): (number | null)[] {
  const keep = new Set([1, pages, page - 2, page - 1, page, page + 1, page + 2].filter((p) => p >= 1 && p <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push(p - sorted[i - 1]! === 2 ? p - 1 : null);
    out.push(p);
  });
  return out;
}

type PaginationOwn = {
  /** The current page, from 1. */
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  label?: string;
  className?: string;
};
/**
 * Numbered pages under a table: where this page sits ("51–100 of 1,234"), Previous / Next and the page
 * numbers around the current one. Shows nothing when everything fits on one page.
 */
export function Pagination({ page, pageSize, total, onChange, label = 'Pages', className, ...rest }: PaginationOwn & RootProps<'nav', PaginationOwn>) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  const fmt = (n: number) => n.toLocaleString('en-US');
  return (
    <nav {...rest} aria-label={label} className={cx('pv-pager', className)}>
      <span className="pv-pager-range">{fmt(first)}–{fmt(last)} of {fmt(total)}</span>
      <span className="pv-pager-pages">
        <button type="button" className="pv-pager-btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}><IChevronLeft size={14} /></button>
        {pageWindow(page, pages).map((p, i) => p == null
          ? <span key={`gap${i}`} className="pv-pager-gap" aria-hidden="true">…</span>
          : <button key={p} type="button" className="pv-pager-btn" aria-current={p === page ? 'page' : undefined} aria-label={`Page ${p}`} onClick={() => onChange(p)}>{fmt(p)}</button>)}
        <button type="button" className="pv-pager-btn" aria-label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)}><IChevronRight size={14} /></button>
      </span>
    </nav>
  );
}
