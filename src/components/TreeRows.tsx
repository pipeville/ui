import { useState, type ReactNode } from 'react';
import { IChevronRight } from '../icons.js';
import { cx, useMessages } from '../ui-context.js';
import { TableRow } from './Table.js';

export interface TreeRowContext {
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

/**
 * Rows with children inside a Table: each parent gets an expand toggle in its first cell and its children
 * are indented under it. `renderCells` returns the row's cells as for TableRow; the first one is wrapped
 * with the toggle and the indent. Open rows are kept in state (or controlled with `expanded`).
 */
export function TreeRows<T>({ items, getId, getChildren, renderCells, defaultExpanded = [], expanded, onExpandedChange, rowProps }: {
  items: T[];
  getId: (item: T) => string;
  getChildren: (item: T) => T[] | undefined;
  renderCells: (item: T, ctx: TreeRowContext) => ReactNode[];
  /** Ids open at first; `true` opens every parent. */
  defaultExpanded?: string[] | true;
  /** Controlled: the open ids. */
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Extra props per row (onClick, dim). */
  rowProps?: (item: T, ctx: TreeRowContext) => { onClick?: () => void; dim?: boolean; className?: string };
}) {
  const m = useMessages();
  const [own, setOwn] = useState<string[] | true>(defaultExpanded);
  const open = expanded ?? own;
  const isOpen = (id: string) => open === true || open.includes(id);
  const toggle = (id: string) => {
    const all = open === true ? collectParents(items, getId, getChildren) : open;
    const next = all.includes(id) ? all.filter((x) => x !== id) : [...all, id];
    if (!expanded) setOwn(next);
    onExpandedChange?.(next);
  };

  const rows: ReactNode[] = [];
  const walk = (list: T[], depth: number) => {
    for (const item of list) {
      const id = getId(item);
      const kids = getChildren(item);
      const hasChildren = !!kids?.length;
      const ctx = { depth, hasChildren, expanded: hasChildren && isOpen(id) };
      const [first, ...rest] = renderCells(item, ctx);
      const extra = rowProps?.(item, ctx);
      rows.push(
        <TableRow key={id} aria-level={depth + 1} aria-expanded={hasChildren ? ctx.expanded : undefined} {...extra}
          className={cx('pv-tree-row', extra?.className)} data-depth={depth}>
          <span role="cell" className="pv-tree-cell" style={{ paddingLeft: `calc(${depth} * var(--tree-indent))` }}>
            {hasChildren ? (
              <button type="button" className="pv-tree-toggle" aria-expanded={ctx.expanded} aria-label={ctx.expanded ? m.collapse : m.expand}
                onClick={(e) => { e.stopPropagation(); toggle(id); }}>
                <IChevronRight size={14} />
              </button>
            ) : <span className="pv-tree-spacer" aria-hidden="true" />}
            <span className="pv-tree-content">{first}</span>
          </span>
          {rest}
        </TableRow>,
      );
      if (hasChildren && ctx.expanded) walk(kids!, depth + 1);
    }
  };
  walk(items, 0);
  return <>{rows}</>;
}

function collectParents<T>(items: T[], getId: (i: T) => string, getChildren: (i: T) => T[] | undefined): string[] {
  const out: string[] = [];
  const walk = (list: T[]) => { for (const it of list) { const k = getChildren(it); if (k?.length) { out.push(getId(it)); walk(k); } } };
  walk(items);
  return out;
}
