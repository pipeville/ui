import { createContext, useContext, useId, useMemo, useState, type ComponentPropsWithRef, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { IArrowDown, IArrowUp, IChevronRight } from '../icons.js';
import { useScrollTabStop } from '../internal/scroll.js';
import { useStacked } from '../internal/stack.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import { Skeleton } from './feedback.js';
import { Checkbox } from './form.js';
import type { GridSelection } from './selection.js';
import { textClass, type TextSize, type TextStyle } from './text.js';
import { useMergedRefs, type RootProps } from '../internal/props.js';

/** The columns of a grid-template-columns value, one by one: its parts outside parentheses, with repeat(n, …) written out. */
export function splitColumns(template: string): string[] {
  const parts: string[] = template.replace(/\[[^\]]*\]/g, ' ').match(/(?:[^\s()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g) ?? [];
  return parts.flatMap((part) => {
    const repeat = /^repeat\(\s*(\d+)\s*,([\s\S]*)\)$/.exec(part);
    return repeat ? Array.from({ length: Number(repeat[1]) }, () => splitColumns(repeat[2]!)).flat() : [part];
  });
}
/** The number of columns of the Table around, for rows that span all of them; null outside one. */
const ColumnsContext = createContext<number | null>(null);
/** @internal */
export const useTableColumns = () => useContext(ColumnsContext);
/** The Table's own `align`, for what its head draws beside a heading. */
const AlignContext = createContext<ColumnAligns | undefined>(undefined);
/** A column sized by its content: its rows have to share one grid to agree on the width. */
const BY_CONTENT = /\b(?:auto|max-content|min-content|fit-content)\b/;

/** How a Table changes on a phone (up to 640px wide). */
export interface TablePhone {
  /** The columns to leave out, by index: `[1, 3]` drops the second and the fourth from the head and every row. */
  hide: number[];
  /** grid-template-columns for the ones that stay. Default: their part of `columns`. */
  columns?: string;
  /** Default 0: the table fits the screen. */
  minWidth?: number;
}

type TableOwn = {
  label: string;
  /** A grid-template-columns value. `auto`, `max-content` and `fit-content(200px)` size a column by its widest cell over all rows. */
  columns: string;
  minWidth?: number; bare?: boolean;
  /** Zebra rows (`--table-striped-bg`). A theme can stripe every table with `--table-stripe-bg` instead. */
  striped?: boolean;
  /** Rows nest (TreeRows): the table becomes a treegrid, so their levels and open state reach assistive tech. */
  tree?: boolean;
  /** Lines up whole columns, by index: `{ 3: 'end' }` right-aligns the fourth one in the head, every row and the total. A cell's own `align` wins. */
  align?: ColumnAligns;
  /** Keeps the head in view while the page scrolls (`--table-sticky-top` below a sticky bar). Not while the table is too wide for its frame: then the frame scrolls it. */
  stickyHead?: boolean;
  /**
   * Drops columns on a phone, so the table fits instead of scrolling sideways: `{ hide: [1, 3] }`. Leave out what the
   * row's own page or its `detail` shows too: nothing else tells the reader that there was more.
   */
  phone?: TablePhone;
  /**
   * Stacks the cells of each row while the columns don't fit the frame: the first on a line of its own, the others under
   * it with their headings in front. Keeps every column, also with inputs in the cells. `minWidth` says when flexible
   * columns are too narrow.
   */
  stack?: boolean;
  children: ReactNode;
};
/**
 * Grid-based data table in a bordered, horizontally scrolling frame. `columns` is a CSS
 * grid-template-columns value shared by every TableHead / TableRow inside. `bare` drops the
 * frame (border, radius, background) for a table that sits inside a Card.
 * `className`, `ref` and the other root props go on the table element itself (inside its scrolling frame).
 */
export function Table({ label, columns, minWidth, bare, striped, tree, align, stickyHead, phone, stack = false, className, style, children, ...rest }: TableOwn & RootProps<'div', TableOwn>) {
  // A table wider than its frame scrolls sideways: the frame becomes a named tab stop so the keyboard can scroll it.
  const [setScroller, frameTab] = useScrollTabStop();
  const [setStackFrame, stacked] = useStacked(stack);
  const setFrame = useMergedRefs<HTMLDivElement>(setScroller, setStackFrame);
  const template = useMemo(() => splitColumns(columns), [columns]);
  const count = Math.max(1, template.length);
  const vars = {
    '--cols': columns, '--table-min-width': `${minWidth ?? 0}px`,
    ...(phone && {
      '--cols-phone': phone.columns ?? template.filter((_, i) => !phone.hide.includes(i)).join(' '),
      '--table-min-width-phone': `${phone.minWidth ?? 0}px`,
    }),
  };
  return (
    <div className={cx('pv-table-wrap', bare && 'pv-table-bare', striped && 'pv-table-striped', stickyHead && 'pv-table-sticky')} data-fits={frameTab !== 0 ? '' : undefined} ref={setFrame} tabIndex={frameTab}
      role={frameTab === 0 ? 'region' : undefined} aria-label={frameTab === 0 ? label : undefined}>
      <div role={tree ? 'treegrid' : 'table'} aria-label={label} data-align-end={columnsAt(align, 'end')} data-align-center={columnsAt(align, 'center')} data-phone-hide={phone?.hide.map((i) => i + 1).join(' ')}
        data-by-content={BY_CONTENT.test(columns) ? '' : undefined} data-stacked={stacked ? '' : undefined} {...rest} className={cx('pv-table', className)} style={{ ...vars, ...style } as CSSProperties}>
        <ColumnsContext.Provider value={count}><AlignContext.Provider value={align}>{children}</AlignContext.Provider></ColumnsContext.Provider>
      </div>
    </div>
  );
}

export type ColumnAlign = 'start' | 'end' | 'center';
/** Alignment by column index (an array works too). */
export type ColumnAligns = Partial<Record<number, ColumnAlign>>;
/** The aligned columns as nth-child numbers, which tables.css matches. */
const columnsAt = (align: ColumnAligns | undefined, side: ColumnAlign) =>
  (align && Object.entries(align).filter(([, a]) => a === side).map(([i]) => Number(i) + 1).join(' ')) || undefined;
const alignClass = (a?: ColumnAlign) => (a === 'end' ? 'pv-text-right' : a === 'center' ? 'pv-text-center' : undefined);

/** The column a table is sorted by (its index) and which way. */
export interface TableSort { column: number; direction: 'asc' | 'desc' }

type TableHeadOwn = {
  columns: ReactNode[]; align?: ColumnAligns;
  /** The columns that can be sorted, by index: their headings become buttons. */
  sortable?: readonly number[];
  /** How the rows are sorted now; null when they are in their own order. */
  sort?: TableSort | null;
  /** A press on a heading asks for ascending, then descending, then null. Sort the rows yourself, here or on the server. */
  onSortChange?: (sort: TableSort | null) => void;
};
/**
 * Header row: one column header per entry (an empty string for icon columns). `align` lines up
 * headers with their cells, by column index: `{ 3: 'end' }` right-aligns the fourth header
 * (an array of alignments works too). To align the cells as well, set `align` on the Table instead.
 */
export function TableHead({ columns, align, sortable, sort, onSortChange, className, ...rest }: TableHeadOwn & RootProps<'div', TableHeadOwn>) {
  const tableAlign = useContext(AlignContext);
  const heading = (label: ReactNode, i: number) => {
    if (!sortable?.includes(i)) return <span key={i} role="columnheader" className={alignClass(align?.[i])}>{label}</span>;
    const now = sort?.column === i ? sort.direction : null;
    const next: TableSort | null = now === null ? { column: i, direction: 'asc' } : now === 'asc' ? { column: i, direction: 'desc' } : null;
    const Arrow = now === 'desc' ? IArrowDown : IArrowUp;
    return (
      <span key={i} role="columnheader" className={alignClass(align?.[i])} aria-sort={now ? (now === 'asc' ? 'ascending' : 'descending') : undefined}>
        <button type="button" className="pv-table-sort" data-part="sort" data-align={align?.[i] ?? tableAlign?.[i]} data-sorted={now ?? undefined} onClick={() => onSortChange?.(next)}>
          {label}<Arrow size={12} />
        </button>
      </span>
    );
  };
  return (
    <div role="row" {...rest} className={cx('pv-tr pv-head', className)}>
      {columns.map(heading)}
    </div>
  );
}

/** What answers a click by itself, so a clickable row leaves it alone. */
const CONTROL = 'a, button, input, select, textarea, label, summary, [contenteditable="true"], [role="button"], [role="menuitem"], [role="option"]';
/** Whether a click in a row belongs to a control in it, or to a menu or dialog it opened (React bubbles those through portals). */
function fromControl(e: MouseEvent<HTMLElement>): boolean {
  const target = e.target as Element;
  if (!e.currentTarget.contains(target)) return true;
  const control = target.closest(CONTROL);
  return !!control && control !== e.currentTarget && e.currentTarget.contains(control);
}

/**
 * Body row. `dim` greys it out (disabled users, expired invites); `size` sets the text size of every cell (a dense
 * log row in `xs`); `total` is the sum at the foot; `selected` tints it.
 * `onClick` makes the whole row clickable, and with the keyboard too: it is a Tab stop, and Enter or Space clicks it.
 * Clicks on links, buttons and inputs inside the row stay theirs.
 */
export function TableRow({ dim, size, total, selected, className, onClick, onKeyDown, ...rest }: ComponentPropsWithRef<'div'> & { dim?: boolean; size?: TextSize; total?: boolean; selected?: boolean }) {
  const cls = cx('pv-tr', dim && 'pv-dim', size && `pv-text-${size}`, total && 'pv-total', selected && 'pv-selected', onClick && 'pv-click', className);
  if (!onClick) return <div role="row" className={cls} {...{ ...rest, onKeyDown }} />;
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    e.currentTarget.click();
  };
  return <div role="row" className={cls} tabIndex={0} onKeyDown={key} onClick={(e) => { if (!fromControl(e)) onClick(e); }} {...rest} />;
}

type TableLinkRowOwn = { href: string; dim?: boolean; children: ReactNode };
/** Body row that is a link to a detail page: the whole row navigates, and keeps the text colour. */
export function TableLinkRow({ href, dim, className, children, ...rest }: TableLinkRowOwn & RootProps<'a', TableLinkRowOwn>) {
  return <UILink role="row" {...rest} href={href} className={cx('pv-tr pv-click pv-link', dim && 'pv-dim', className)}>{children}</UILink>;
}

type TableFullRowOwn = { children: ReactNode };
/** A row with one cell across every column: a note, an Empty, a LoadError, a form that adds a row. */
export function TableFullRow({ className, children, ...rest }: TableFullRowOwn & RootProps<'div', TableFullRowOwn>) {
  return (
    <div role="row" {...rest} className={cx('pv-table-full', className)}>
      <div role="cell" aria-colspan={useTableColumns() ?? undefined}>{children}</div>
    </div>
  );
}

type TableSkeletonOwn = { rows?: number };
/** Placeholder rows in the Table's own columns while its data loads. QueryView draws them by itself inside a Table. */
export function TableSkeleton({ rows = 5, className, ...rest }: TableSkeletonOwn & RootProps<'div', TableSkeletonOwn>) {
  const m = useMessages();
  const columns = useTableColumns() ?? 1;
  return (
    <div role="rowgroup" aria-busy="true" {...rest} className={className} data-pv="table-skeleton">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} role="row" className="pv-tr">
          {Array.from({ length: columns }, (_, c) => (
            <span key={c} role="cell">{r === 0 && c === 0 && <span className="pv-sr-only">{m.loading}</span>}<Skeleton h={12} w={`${(c ? 45 : 60) + ((r * 17 + c * 23) % 35)}%`} /></span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Open state that the app may hold. */
function useOpen(open: boolean | undefined, defaultOpen: boolean, onOpenChange: ((open: boolean) => void) | undefined) {
  const [own, setOwn] = useState(defaultOpen);
  const shown = open ?? own;
  return [shown, () => { if (open === undefined) setOwn(!shown); onOpenChange?.(!shown); }] as const;
}

type TableExpandRowOwn = {
  /** What opens under the row, across the table. Rendered only while it is open. */
  detail: ReactNode;
  /** What the row is, for screen readers: the button in front says "Details: …". */
  label: string;
  defaultOpen?: boolean;
  /** Controlled: whether it is open. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  dim?: boolean;
  size?: TextSize;
  selected?: boolean;
  /** The row's cells. */
  children: ReactNode;
};
/**
 * A row that opens to show more under it: a log entry, a failed run. A click anywhere on the row turns it; its own
 * links and buttons stay theirs. It puts an arrow in front as the row's first cell, so start the Table's `columns` with 20px and
 * its head with ''.
 */
export function TableExpandRow({ detail, label, defaultOpen = false, open, onOpenChange, children, ...rest }: TableExpandRowOwn & Omit<RootProps<'div', TableExpandRowOwn>, 'onClick'>) {
  const m = useMessages();
  const id = useId();
  const [shown, toggle] = useOpen(open, defaultOpen, onOpenChange);
  return (
    <>
      {/* The arrow is the Tab stop; the row itself only takes clicks. */}
      <TableRow data-pv="table-expand-row" data-state={shown ? 'open' : 'closed'} {...rest} onClick={toggle} tabIndex={-1}>
        <span role="cell" className="pv-table-expand" data-part="lead">
          <button type="button" className="pv-tree-toggle" aria-expanded={shown} aria-controls={shown ? id : undefined} aria-label={m.detailsOf(label)} onClick={toggle}><IChevronRight size={14} /></button>
        </span>
        {children}
      </TableRow>
      {shown && <TableFullRow id={id} className="pv-table-detail" data-part="detail">{detail}</TableFullRow>}
    </>
  );
}

type TableGroupOwn = {
  /** The group's name, on a row across the table above its rows. */
  label: ReactNode;
  /** After the name: a count, a total. */
  meta?: ReactNode;
  /** At the right end: Buttons, an ActionMenu. */
  actions?: ReactNode;
  /** The heading folds the group. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  /** Controlled: whether its rows show. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The group's rows. */
  children?: ReactNode;
};
/** Rows of a Table under a heading: services by project, events by day. The groups share the table's columns and head. */
export function TableGroup({ label, meta, actions, collapsible, defaultOpen = true, open, onOpenChange, className, children, ...rest }: TableGroupOwn & RootProps<'div', TableGroupOwn>) {
  const id = useId();
  const [state, toggle] = useOpen(open, defaultOpen, onOpenChange);
  const shown = !collapsible || state;
  return (
    <div role="rowgroup" aria-labelledby={id} {...rest} className={cx('pv-table-group', className)} data-pv="table-group">
      <TableFullRow className="pv-table-group-head">
        {collapsible
          ? <button type="button" className="pv-table-group-toggle" aria-expanded={shown} onClick={toggle}><IChevronRight size={14} /><span id={id} data-part="title">{label}</span></button>
          : <span id={id} className="pv-table-group-title" data-part="title">{label}</span>}
        {meta != null && <span className="pv-table-group-meta" data-part="meta">{meta}</span>}
        {actions && <span className="pv-table-group-actions" data-part="actions">{actions}</span>}
      </TableFullRow>
      {shown && children}
    </div>
  );
}

type SelectAllOwn = { selection: GridSelection; label?: string };
/**
 * The checkbox over a column of TableSelectCells: put it in TableHead's `columns`. Checked when every row is
 * selected, mixed when some are; a click selects all, or clears when all are selected.
 */
export function TableSelectAll({ selection, label, className }: SelectAllOwn & { className?: string }) {
  const m = useMessages();
  return (
    <Checkbox hideLabel className={cx('pv-table-select', className)} checked={selection.allSelected} indeterminate={selection.selecting && !selection.allSelected}
      onChange={() => (selection.allSelected ? selection.clear() : selection.selectAll())}>{label ?? m.selectAll}</Checkbox>
  );
}

type SelectCellOwn = {
  /** From useGridSelection(ids), with the ids of the rows shown, in order. */
  selection: GridSelection;
  id: string;
  /** What the row is, for screen readers: "Select" goes in front ("Select Invoice 12"). */
  label: string;
  disabled?: boolean;
};
/** A row's checkbox cell. Shift-click selects every row from the last one clicked. Show the actions in a SelectionBar. */
export function TableSelectCell({ selection, id, label, disabled, className, ...rest }: SelectCellOwn & RootProps<'span', SelectCellOwn>) {
  const m = useMessages();
  return (
    <span role="cell" data-part="lead" {...rest} className={className}>
      <Checkbox hideLabel className="pv-table-select" checked={selection.has(id)} disabled={disabled}
        onChange={(e) => selection.toggle(id, (e.nativeEvent as unknown as MouseEvent).shiftKey)}>{m.selectItem(label)}</Checkbox>
    </span>
  );
}

/**
 * One cell. Takes the Text style props for its content (`tone="muted"`, `mono`, `size="sm"`, `align="end"`);
 * `numeric` lines digits up in a column. `truncate` cuts long content with an ellipsis instead of widening the column.
 */
export function TableCell({ size, tone, weight, mono, truncate, align, nowrap, numeric, breakAnywhere, className, ...rest }: ComponentPropsWithRef<'span'> & Omit<TextStyle, 'block' | 'grow'>) {
  return <span role="cell" className={cx(textClass({ size, tone, weight, mono, truncate, align, nowrap, numeric, breakAnywhere }), truncate && 'pv-min-0', className)} {...rest} />;
}
