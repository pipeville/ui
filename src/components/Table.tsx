import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { useScrollTabStop } from '../internal/scroll.js';
import { cx, UILink } from '../provider.js';
import { textClass, type TextSize, type TextStyle } from './text.js';

/**
 * Grid-based data table in a bordered, horizontally scrolling frame. `columns` is a CSS
 * grid-template-columns value shared by every TableHead / TableRow inside. `bare` drops the
 * frame (border, radius, background) for a table that sits inside a Card.
 */
export function Table({ label, columns, minWidth, bare, striped, tree, className, children }: {
  label: string; columns: string; minWidth?: number; bare?: boolean;
  /** Zebra rows (`--table-striped-bg`). A theme can stripe every table with `--table-stripe-bg` instead. */
  striped?: boolean;
  /** Rows nest (TreeRows): the table becomes a treegrid, so their levels and open state reach assistive tech. */
  tree?: boolean;
  className?: string; children: ReactNode;
}) {
  // A table wider than its frame scrolls sideways: the frame becomes a named tab stop so the keyboard can scroll it.
  const [setFrame, frameTab] = useScrollTabStop();
  return (
    <div className={cx('table-wrap', bare && 'table-bare', striped && 'table-striped')} ref={setFrame} tabIndex={frameTab}
      role={frameTab === 0 ? 'region' : undefined} aria-label={frameTab === 0 ? label : undefined}>
      <div role={tree ? 'treegrid' : 'table'} aria-label={label} className={className} style={{ '--cols': columns, minWidth } as CSSProperties}>{children}</div>
    </div>
  );
}

export type ColumnAlign = 'start' | 'end' | 'center';
const alignClass = (a?: ColumnAlign) => (a === 'end' ? 'text-right' : a === 'center' ? 'text-center' : undefined);

/**
 * Header row: one column header per entry (an empty string for icon columns). `align` lines up
 * headers with their cells, by column index: `{ 3: 'end' }` right-aligns the fourth header
 * (an array of alignments works too).
 */
export function TableHead({ columns, align, className, style }: { columns: ReactNode[]; align?: Partial<Record<number, ColumnAlign>>; className?: string; style?: CSSProperties }) {
  return (
    <div role="row" className={cx('tr head', className)} style={style}>
      {columns.map((c, i) => <span key={i} role="columnheader" className={alignClass(align?.[i])}>{c}</span>)}
    </div>
  );
}

/**
 * Body row. `dim` greys it out (disabled users, expired invites); `onClick` makes the whole row clickable;
 * `size` sets the text size of every cell (a dense log row in `xs`).
 */
export function TableRow({ dim, size, className, ...rest }: HTMLAttributes<HTMLDivElement> & { dim?: boolean; size?: TextSize }) {
  return <div role="row" className={cx('tr', dim && 'dim', size && `text-${size}`, rest.onClick && 'click', className)} {...rest} />;
}

/** Body row that is a link to a detail page: the whole row navigates, and keeps the text colour. */
export function TableLinkRow({ href, dim, className, title, children }: { href: string; dim?: boolean; className?: string; title?: string; children: ReactNode }) {
  return <UILink href={href} role="row" title={title} className={cx('tr click link', dim && 'dim', className)}>{children}</UILink>;
}

/**
 * One cell. Takes the Text style props for its content (`tone="muted"`, `mono`, `size="sm"`, `align="end"`);
 * `numeric` lines digits up in a column. `truncate` cuts long content with an ellipsis instead of widening the column.
 */
export function TableCell({ size, tone, weight, mono, truncate, align, nowrap, numeric, breakAnywhere, className, ...rest }: HTMLAttributes<HTMLSpanElement> & Omit<TextStyle, 'block' | 'grow'>) {
  return <span role="cell" className={cx(textClass({ size, tone, weight, mono, truncate, align, nowrap, numeric, breakAnywhere }), truncate && 'min-0', className)} {...rest} />;
}
