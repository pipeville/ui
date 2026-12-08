import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cx, UILink } from '../provider';

/**
 * Grid-based data table in a bordered, horizontally scrolling frame. `columns` is a CSS
 * grid-template-columns value shared by every TableHead / TableRow inside. `bare` drops the
 * frame (border, radius, background) for a table that sits inside a Card.
 */
export function Table({ label, columns, minWidth, bare, className, children }: {
  label: string; columns: string; minWidth?: number; bare?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <div className={cx('table-wrap', bare && 'table-bare')}>
      <div role="table" aria-label={label} className={className} style={{ '--cols': columns, minWidth } as CSSProperties}>{children}</div>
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

/** Body row. `dim` greys it out (disabled users, expired invites); `onClick` makes the whole row clickable. */
export function TableRow({ dim, className, ...rest }: HTMLAttributes<HTMLDivElement> & { dim?: boolean }) {
  return <div role="row" className={cx('tr', dim && 'dim', rest.onClick && 'click', className)} {...rest} />;
}

/** Body row that is a link to a detail page: the whole row navigates, and keeps the text colour. */
export function TableLinkRow({ href, dim, className, title, children }: { href: string; dim?: boolean; className?: string; title?: string; children: ReactNode }) {
  return <UILink href={href} role="row" title={title} className={cx('tr click link', dim && 'dim', className)}>{children}</UILink>;
}

export function TableCell({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span role="cell" className={className} {...rest} />;
}
