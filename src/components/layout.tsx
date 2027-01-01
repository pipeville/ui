import type { ComponentPropsWithRef, CSSProperties, ElementType, FormHTMLAttributes, HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';

/** Spacing steps, in pixels. They match the `pv-gap-*` utility classes. */
export type Gap = 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32;
export type FlexAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch';
export type FlexJustify = 'start' | 'center' | 'end' | 'between';

const alignClass: Record<FlexAlign, string> = { start: 'pv-items-start', center: 'pv-items-center', end: 'pv-items-end', baseline: 'pv-items-baseline', stretch: 'pv-items-stretch' };
const justifyClass: Record<FlexJustify, string | undefined> = { start: undefined, center: 'pv-justify-center', end: 'pv-justify-end', between: 'pv-justify-between' };

type FlexProps = HTMLAttributes<HTMLElement> & Pick<FormHTMLAttributes<HTMLFormElement>, 'noValidate'> & {
  gap?: Gap;
  align?: FlexAlign;
  justify?: FlexJustify;
  /** Let children wrap onto the next line. */
  wrap?: boolean;
  /** Take the free space in a parent row (flex: 1, min-width: 0). */
  grow?: boolean;
  /** Let it shrink below its content in a parent row (min-width: 0), so long text inside can truncate. */
  shrink?: boolean;
  ref?: Ref<HTMLElement>;
  as?: 'div' | 'span' | 'section' | 'ul' | 'ol' | 'li' | 'header' | 'footer' | 'nav' | 'form';
};

function flexClass(dir: 'row' | 'col', { gap, align, justify, wrap, grow, shrink }: Pick<FlexProps, 'gap' | 'align' | 'justify' | 'wrap' | 'grow' | 'shrink'>) {
  return cx(dir === 'col' ? 'pv-flex pv-col' : 'pv-flex', `pv-gap-${gap}`, align && alignClass[align], justify && justifyClass[justify], wrap && 'pv-wrap', grow && 'pv-grow', shrink && 'pv-min-0');
}

/** Vertical flex column: children one under another with an even gap (default 12px). */
export function Stack({ gap = 12, align, justify, wrap, grow, shrink, as = 'div', className, ...rest }: FlexProps) {
  const Tag = as as ElementType;
  return <Tag className={cx(flexClass('col', { gap, align, justify, wrap, grow, shrink }), className)} {...rest} />;
}

/** Horizontal flex row, vertically centered, with an even gap (default 8px). */
export function Row({ gap = 8, align = 'center', justify, wrap, grow, shrink, as = 'div', className, ...rest }: FlexProps) {
  const Tag = as as ElementType;
  return <Tag className={cx(flexClass('row', { gap, align, justify, wrap, grow, shrink }), className)} {...rest} />;
}

type SpacerOwn = object;
/** Empty element that takes the free space in a Row or Toolbar, pushing what follows to the end. */
export const Spacer = ({ className, ...rest }: SpacerOwn & RootProps<'span', SpacerOwn>) => <span {...rest} className={cx('pv-grow', className)} aria-hidden="true" />;

/**
 * Grid with equal columns (`columns` is a count) or any grid-template-columns value.
 * It folds into one column under 640px unless `keep` is set; auto-fit and auto-fill columns wrap by themselves instead.
 */
export function Grid({ columns = 2, gap = 12, keep, align, className, style, ...rest }: ComponentPropsWithRef<'div'> & {
  columns?: number | string; gap?: Gap; keep?: boolean; align?: FlexAlign;
}) {
  const cols = typeof columns === 'number' ? `repeat(${columns}, minmax(0, 1fr))` : columns;
  const fold = !keep && !/auto-fi[lt]/.test(cols);
  return (
    <div
      className={cx('pv-grid', `pv-gap-${gap}`, fold && 'pv-grid-fold', align && alignClass[align], className)}
      style={{ gridTemplateColumns: cols, ...style } as CSSProperties}
      {...rest}
    />
  );
}

/** Main + side columns for detail pages. They sit side by side when there is room and stack when narrow. */
export function Columns({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('pv-cols', className)} {...rest} />;
}

/** One column inside Columns: the wide main one, or `side` for the narrow one. Children stack 20px apart. */
export function Column({ side, className, ...rest }: ComponentPropsWithRef<'div'> & { side?: boolean }) {
  return <div className={cx(side ? 'pv-col-side' : 'pv-col-main', className)} {...rest} />;
}

type ToolbarSeparatorOwn = { className?: string };
/** A thin upright line between groups of buttons in a Toolbar, a Row or a PageHeader's actions. */
export const ToolbarSeparator = ({ className, ...rest }: ToolbarSeparatorOwn & RootProps<'span', ToolbarSeparatorOwn>) => (
  <span {...rest} className={cx('pv-vsep', className)} role="separator" aria-orientation="vertical" data-pv="toolbar-separator" />
);

type ToolbarOwn = { gap?: Gap; className?: string; children: ReactNode };
/**
 * The row of controls above a list or table: filters on the left; a SearchInput inside moves to the
 * right end (and to its own full-width line on phones). Put a Spacer before anything else that
 * should sit at the end. `gap` tightens it (default 12px) when it holds many controls.
 */
export function Toolbar({ gap, className, children, ...rest }: ToolbarOwn & RootProps<'div', ToolbarOwn>) {
  return <div {...rest} className={cx('pv-toolbar', gap !== undefined && `pv-gap-${gap}`, className)}>{children}</div>;
}

type BentoOwn = { columns?: 2 | 3 | 4; children: ReactNode };
/**
 * Bento grid: cards of different widths and heights in one grid, for dashboards and overview pages.
 * Put each card in a BentoCell. `columns` applies when there is room; it drops to two columns when the
 * grid itself is narrower than 720px and to one under 480px (container width, not the window).
 * `className` and the other root props go on the grid (inside its container-query wrapper).
 */
export function Bento({ columns = 3, className, children, ...rest }: BentoOwn & RootProps<'div', BentoOwn>) {
  return (
    <div className="pv-bento-wrap">
      <div {...rest} className={cx('pv-bento', `pv-bento-${columns}`, className)}>{children}</div>
    </div>
  );
}

type BentoCellOwn = { span?: 1 | 2 | 3 | 4; rows?: 1 | 2 | 3; className?: string; children: ReactNode };
/**
 * One tile of a Bento: `span` columns wide and `rows` rows tall. A Card inside fills the tile, so
 * the cards of a row line up at the bottom.
 */
export function BentoCell({ span = 1, rows = 1, className, children, ...rest }: BentoCellOwn & RootProps<'div', BentoCellOwn>) {
  return <div {...rest} className={cx('pv-bento-cell', span > 1 && `pv-bento-span-${span}`, rows > 1 && `pv-bento-rows-${rows}`, className)}>{children}</div>;
}
