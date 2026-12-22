import type { ComponentPropsWithRef, CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { useScrollTabStop } from '../internal/scroll.js';
import { cx, UILink, useMessages } from '../ui-context.js';
import { Checkbox } from './form.js';
import type { GridSelection } from './selection.js';
import { textClass, type TextSize, type TextStyle } from './text.js';
import type { RootProps } from '../internal/props.js';

type TableOwn = {
  label: string; columns: string; minWidth?: number; bare?: boolean;
  /** Zebra rows (`--table-striped-bg`). A theme can stripe every table with `--table-stripe-bg` instead. */
  striped?: boolean;
  /** Rows nest (TreeRows): the table becomes a treegrid, so their levels and open state reach assistive tech. */
  tree?: boolean;
  /** Lines up whole columns, by index: `{ 3: 'end' }` right-aligns the fourth one in the head, every row and the total. A cell's own `align` wins. */
  align?: ColumnAligns;
  /** Keeps the head in view while the page scrolls (`--table-sticky-top` below a sticky bar). Not while the table is too wide for its frame: then the frame scrolls it. */
  stickyHead?: boolean;
  children: ReactNode;
};
/**
 * Grid-based data table in a bordered, horizontally scrolling frame. `columns` is a CSS
 * grid-template-columns value shared by every TableHead / TableRow inside. `bare` drops the
 * frame (border, radius, background) for a table that sits inside a Card.
 * `className`, `ref` and the other root props go on the table element itself (inside its scrolling frame).
 */
export function Table({ label, columns, minWidth, bare, striped, tree, align, stickyHead, className, style, children, ...rest }: TableOwn & RootProps<'div', TableOwn>) {
  // A table wider than its frame scrolls sideways: the frame becomes a named tab stop so the keyboard can scroll it.
  const [setFrame, frameTab] = useScrollTabStop();
  return (
    <div className={cx('pv-table-wrap', bare && 'pv-table-bare', striped && 'pv-table-striped', stickyHead && 'pv-table-sticky')} data-fits={frameTab !== 0 ? '' : undefined} ref={setFrame} tabIndex={frameTab}
      role={frameTab === 0 ? 'region' : undefined} aria-label={frameTab === 0 ? label : undefined}>
      <div role={tree ? 'treegrid' : 'table'} aria-label={label} data-align-end={columnsAt(align, 'end')} data-align-center={columnsAt(align, 'center')} {...rest} className={className} style={{ '--cols': columns, minWidth, ...style } as CSSProperties}>{children}</div>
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

type TableHeadOwn = { columns: ReactNode[]; align?: ColumnAligns };
/**
 * Header row: one column header per entry (an empty string for icon columns). `align` lines up
 * headers with their cells, by column index: `{ 3: 'end' }` right-aligns the fourth header
 * (an array of alignments works too). To align the cells as well, set `align` on the Table instead.
 */
export function TableHead({ columns, align, className, ...rest }: TableHeadOwn & RootProps<'div', TableHeadOwn>) {
  return (
    <div role="row" {...rest} className={cx('pv-tr pv-head', className)}>
      {columns.map((c, i) => <span key={i} role="columnheader" className={alignClass(align?.[i])}>{c}</span>)}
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
    <span role="cell" {...rest} className={className}>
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
