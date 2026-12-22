import { Fragment, type ReactNode } from 'react';
import { numberFormat } from '../internal/format.js';
import { cx, UILink, useMessages, useUI } from '../ui-context.js';
import { IChevronLeft, IChevronRight } from '../icons.js';
import type { RootProps } from '../internal/props.js';
import { Button, ButtonLink } from './Button.js';
import { ErrorAlert } from './feedback.js';

/** What a TabNavItem's own link takes: spread it on the router's link. */
export interface TabNavLinkProps { className: string; 'aria-current': 'page' | undefined; children: ReactNode }

export interface TabNavItem {
  /** Where the tab goes. */
  href: string;
  /**
   * Draws the link yourself, for one that takes more than an address: a router link that carries the current search
   * along. Spread the props it gets on it.
   */
  render?: (props: TabNavLinkProps) => ReactNode;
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
      {items.map((t) => {
        const link: TabNavLinkProps = {
          className: 'pv-tab-nav-item', 'aria-current': t.current ? 'page' : undefined,
          children: <>{t.label}{t.count !== undefined && t.count !== null && t.count !== '' && <span className="pv-n">{t.count}</span>}</>,
        };
        return t.render ? <Fragment key={t.href}>{t.render(link)}</Fragment> : <UILink key={t.href} href={t.href} {...link} />;
      })}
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
  /** How the numbers are written. Default: UIProvider's `locale`. */
  locale?: string;
  className?: string;
};
/**
 * Numbered pages under a table: where this page sits ("51–100 of 1,234"), Previous / Next and the page
 * numbers around the current one. Shows nothing when everything fits on one page.
 */
export function Pagination({ page, pageSize, total, onChange, label, locale: ownLocale, className, ...rest }: PaginationOwn & RootProps<'nav', PaginationOwn>) {
  const { locale, messages: m } = useUI();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  // Without a locale the kit's own English text sets the numbers too.
  const fmt = (n: number) => numberFormat(ownLocale ?? locale ?? 'en-US').format(n);
  return (
    <nav {...rest} aria-label={label ?? m.pages} className={cx('pv-pager', className)}>
      <span className="pv-pager-range">{m.paginationRange(first, last, total, fmt)}</span>
      <span className="pv-pager-pages">
        <button type="button" className="pv-pager-btn" aria-label={m.previousPage} disabled={page <= 1} onClick={() => onChange(page - 1)}><IChevronLeft size={14} /></button>
        {pageWindow(page, pages).map((p, i) => p == null
          ? <span key={`gap${i}`} className="pv-pager-gap" aria-hidden="true">…</span>
          : <button key={p} type="button" className="pv-pager-btn" aria-current={p === page ? 'page' : undefined} aria-label={m.page(fmt(p))} onClick={() => onChange(p)}>{fmt(p)}</button>)}
        <button type="button" className="pv-pager-btn" aria-label={m.nextPage} disabled={page >= pages} onClick={() => onChange(page + 1)}><IChevronRight size={14} /></button>
      </span>
    </nav>
  );
}

type LoadMoreOwn = {
  /** There is more to load. Without it only `end` shows. */
  hasMore: boolean;
  onLoadMore: () => void;
  /** The next part is on its way. */
  busy?: boolean;
  /** What the last try threw: it shows above the button, which then says "Try again". */
  error?: unknown;
  /** How many are shown, and of how many: "50 of 1,204" beside the button. */
  shown?: number;
  total?: number;
  /** The button's text: "Load older events". */
  label?: ReactNode;
  /** In the button's place once everything is loaded: "That's everything in this range." */
  end?: ReactNode;
  className?: string;
};
/**
 * The foot of a list that grows: a button that loads the next part, then a line that says it was the last. For a
 * list with a known length that people jump around in, use Pagination.
 */
export function LoadMore({ hasMore, onLoadMore, busy, error, shown, total, label, end, className, ...rest }: LoadMoreOwn & RootProps<'div', LoadMoreOwn>) {
  const { locale, messages: m } = useUI();
  if (!hasMore && !error && end == null) return null;
  const fmt = (n: number) => numberFormat(locale ?? 'en-US').format(n);
  return (
    <div {...rest} className={cx('pv-load-more', className)} data-pv="load-more">
      <ErrorAlert error={busy ? null : error} />
      {hasMore || error ? (
        <div className="pv-load-more-row">
          <Button variant="secondary" size="sm" busy={busy} onClick={onLoadMore}>{error && !busy ? m.tryAgain : label ?? m.loadMore}</Button>
          {shown !== undefined && total !== undefined && <span className="pv-load-more-count" data-part="count">{m.shownOf(shown, total, fmt)}</span>}
        </div>
      ) : <span className="pv-load-more-end" data-part="end">{end}</span>}
    </div>
  );
}

type PrevNextOwn = {
  /** Where the first button goes: an address, or what it does. Without it the button is off. */
  previous?: string | (() => void) | null;
  /** The same for the second button. */
  next?: string | (() => void) | null;
  /** Default "Previous" and "Next": "Newer" and "Older" for a list by time. */
  previousLabel?: string;
  nextLabel?: string;
  /** Arrows only, with the labels as their names. */
  iconOnly?: boolean;
  /** Accessible name of the pair: "Runs". */
  label?: string;
  className?: string;
  /** Between the buttons: "3 of 12", a date. */
  children?: ReactNode;
};
/** Two buttons that step to the record or page before and after, when there are no page numbers to show: runs, events, a cursor. */
export function PrevNext({ previous, next, previousLabel, nextLabel, iconOnly, label, className, children, ...rest }: PrevNextOwn & RootProps<'nav', PrevNextOwn>) {
  const m = useMessages();
  const step = (to: PrevNextOwn['next'], name: string, back: boolean) => {
    const look = { variant: 'secondary', size: 'xs', className: iconOnly ? 'pv-prev-next-icon' : undefined, 'aria-label': iconOnly ? name : undefined, title: iconOnly ? name : undefined } as const;
    const text = iconOnly ? (back ? <IChevronLeft size={14} /> : <IChevronRight size={14} />)
      : back ? <><IChevronLeft size={13} />{name}</> : <>{name}<IChevronRight size={13} /></>;
    return typeof to === 'string' ? <ButtonLink {...look} href={to} rel={back ? 'prev' : 'next'}>{text}</ButtonLink> : <Button {...look} disabled={!to} onClick={to ?? undefined}>{text}</Button>;
  };
  return (
    <nav {...rest} aria-label={label ?? m.pages} className={cx('pv-prev-next', className)} data-pv="prev-next">
      {step(previous, previousLabel ?? m.previous, true)}
      {children != null && <span className="pv-prev-next-at" data-part="position">{children}</span>}
      {step(next, nextLabel ?? m.next, false)}
    </nav>
  );
}
