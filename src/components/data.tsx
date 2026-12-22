import type { CSSProperties, ReactNode } from 'react';
import { IArrowDown, IArrowUp } from '../icons.js';
import { numberFormat } from '../internal/format.js';
import { cx, useLocale, useMessages } from '../ui-context.js';
import { Skeleton } from './feedback.js';
import type { RootProps } from '../internal/props.js';

/* ---------- Figures ---------- */

type StatGridOwn = {
  variant?: 'joined' | 'cards';
  columns?: number;
  /** As many columns as fit with each figure at least this wide in px, instead of a fixed `columns`. */
  minWidth?: number;
  /** Joined, without its own border (when it sits inside a Card). */
  bare?: boolean;
  className?: string;
  children: ReactNode;
};
/**
 * A row of figures. `joined`: one bordered box with dividers (a KPI strip, or inside a Card with
 * `bare`); `cards`: one card per figure with a gap. Wraps to two columns on narrow screens.
 */
export function StatGrid({ variant = 'joined', columns = 4, minWidth, bare, className, children, style, ...rest }: StatGridOwn & RootProps<'div', StatGridOwn>) {
  return (
    <div {...rest} className={cx('pv-stats', `pv-stats-${variant}`, bare && 'pv-stats-bare', minWidth !== undefined && 'pv-stats-fit', className)} style={{ '--stat-cols': columns, ...(minWidth !== undefined ? { '--stat-min': `${minWidth}px` } : {}), ...style } as CSSProperties}>
      {children}
    </div>
  );
}

type StatOwn = {
  label: ReactNode;
  value: ReactNode;
  /** Small icon at the label's right end. */
  icon?: ReactNode;
  /** Line under the value: a change, a breakdown. */
  sub?: ReactNode;
  /** Faint last line: where the figure comes from, how old it is. */
  foot?: ReactNode;
  /** bad: red. highlight: the figure that matters, on dark ink (`--stat-highlight-*`). */
  tone?: 'bad' | 'highlight' | 'none';
  /** xs 18px, sm 22px, md 26px, lg 32px. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Grey bars in place of the value and the lines under it while the figure loads; the label stays. */
  loading?: boolean;
  /** Columns the tile spans. */
  span?: number;
  className?: string;
};
/**
 * One figure: a label, the value, and up to two lines under it. Put the value's unit in <small>.
 * `tone="bad"` marks something wrong (red tile in `cards` grids).
 */
export function Stat({ label, value, icon, sub, foot, tone, size = 'md', loading, span, className, style, ...rest }: StatOwn & RootProps<'div', StatOwn>) {
  const m = useMessages();
  return (
    <div aria-busy={loading || undefined} {...rest} className={cx('pv-stat', `pv-stat-${size}`, tone && `pv-stat-${tone}`, className)} style={span ? { gridColumn: `span ${span}`, ...style } : style}>
      <div className="pv-stat-label"><span className="pv-trunc">{label}</span>{icon}</div>
      {/* The bars keep the lines' height, so nothing moves when the figure arrives. */}
      <div className="pv-stat-value">{loading ? <><span className="pv-sr-only">{m.loading}</span><span className="pv-stat-wait"><Skeleton w={84} h={18} /></span></> : value}</div>
      {sub != null && <div className="pv-stat-sub">{loading ? <span className="pv-stat-wait"><Skeleton w={96} h={10} /></span> : sub}</div>}
      {foot != null && <div className="pv-stat-foot">{loading ? <span className="pv-stat-wait"><Skeleton w={72} h={10} /></span> : foot}</div>}
    </div>
  );
}

type DeltaOwn = {
  value: number | null | undefined;
  /** The same figure for the period before. */
  previous: number | null | undefined;
  /** Which way is good: `higher` (visitors), `lower` (errors, load time), `neither` (no colour). */
  better?: 'higher' | 'lower' | 'neither';
  /** Writes the difference itself instead of a percentage: percentage points, a duration. It gets the difference without its sign. */
  format?: (difference: number) => string;
  /** How the percentage is written. Default: UIProvider's `locale`. */
  locale?: string;
  /** After the change, in faint text: "vs last week". */
  children?: ReactNode;
};
/**
 * The change of a figure against the period before: "↑ 12.5%", green when it is good and red when it is bad. From
 * nothing it says "new"; with a side missing, a dash. Made for Stat `sub`.
 */
export function Delta({ value, previous, better = 'higher', format, locale: ownLocale, children, className, ...rest }: DeltaOwn & RootProps<'span', DeltaOwn>) {
  const m = useMessages();
  const locale = useLocale(ownLocale);
  // The kit's own English sets the numbers too when there is no locale, as in Pagination.
  const percent = (share: number) => numberFormat(locale ?? 'en-US', { style: 'percent', maximumFractionDigits: share < 10 ? 1 : 0 }).format(share);
  let text = '—';
  let way = 0;
  if (value != null && previous != null) {
    const change = value - previous;
    if (!format && previous === 0 && change !== 0) text = m.deltaNew;
    else {
      const write = format ?? percent;
      const size = Math.abs(format || !change ? change : change / previous);
      text = write(size);
      // A change too small to show is no change.
      if (text !== write(0)) way = Math.sign(change);
    }
  }
  const tone = !way || better === 'neither' ? 'none' : (way > 0) === (better === 'higher') ? 'ok' : 'bad';
  return (
    <span {...rest} className={cx('pv-delta', className)} data-pv="delta" data-tone={tone}>
      <span className="pv-delta-change" data-part="change">
        {way !== 0 && <>{way > 0 ? <IArrowUp size={12} /> : <IArrowDown size={12} />}<span className="pv-sr-only">{way > 0 ? m.deltaUp : m.deltaDown} </span></>}
        {text}
      </span>
      {children != null && <> <span className="pv-delta-note" data-part="note">{children}</span></>}
    </span>
  );
}

/* ---------- Status ---------- */

export type DotTone = 'ok' | 'bad' | 'warn' | 'off' | 'accent' | 'info';

type StatusDotOwn = { tone?: DotTone; live?: boolean; size?: 'sm' | 'lg'; label?: string; className?: string };
/**
 * A status light. `live` adds a soft ping (it stops for reduced motion). Give `label` when the dot is
 * the only sign of the status; otherwise it is hidden from assistive tech.
 */
export function StatusDot({ tone = 'off', live, size, label, className, ...rest }: StatusDotOwn & RootProps<'span', StatusDotOwn>) {
  return (
    <span {...rest} className={cx('pv-sdot', `pv-sdot-${tone}`, live && 'pv-live', size && `pv-sdot-${size}`, className)}
      role={label ? 'img' : undefined} aria-label={label} title={label} aria-hidden={label ? undefined : true} />
  );
}

/* ---------- Charts ---------- */

/** Axis, grid and cursor props in the kit's chart style, for recharts (or any SVG chart). */
export const chartStyle = {
  tick: { fontFamily: 'var(--font-mono)', fontSize: 11, fill: 'var(--chart-tick, var(--faint))' },
  grid: 'var(--chart-grid, var(--divider))',
  axis: 'var(--chart-axis, var(--border-strong))',
  cursor: 'var(--chart-cursor)',
  dotRing: 'var(--chart-dot-ring, var(--surface))',
} as const;

/** A round axis maximum at or above `v` (1, 2, 2.5, 5 × 10ⁿ). */
export function niceMax(v: number): number {
  const p = 10 ** Math.floor(Math.log10(Math.max(v, 1e-9)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

export interface ChartTooltipRow {
  label: ReactNode;
  value?: ReactNode;
  /** Swatch color (a --chart-* token or any CSS color). */
  color?: string;
}

type ChartTooltipOwn = {
  title?: ReactNode;
  rows?: ChartTooltipRow[];
  note?: ReactNode;
  /** A failure to show in the danger color. */
  error?: ReactNode;
  at?: { x: number; above?: boolean };
};
/**
 * The tooltip every chart uses: a title, rows with a swatch, label and value, and an optional note.
 * As recharts `content` it sits where recharts puts it; `at` positions it over a custom chart instead
 * (x as a fraction of the width; it flips to the left past the middle). With `above` it stands over the chart, inside its width.
 */
export function ChartTooltip({ title, rows = [], note, error, at, className, style: own, ...rest }: ChartTooltipOwn & RootProps<'div', ChartTooltipOwn>) {
  const style: CSSProperties | undefined = at
    ? { left: `${at.x * 100}%`, transform: at.above ? `translate(${-at.x * 100}%, -100%)` : `translateX(${at.x > 0.5 ? '-106%' : '6%'})` }
    : undefined;
  return (
    <div {...rest} className={cx(cx('pv-chart-tip', at && 'pv-chart-tip-at', at?.above && 'pv-chart-tip-above'), className)} style={{ ...style, ...own }}>
      {title != null && <div className="pv-chart-tip-title">{title}</div>}
      {rows.map((r, i) => (
        <div key={i} className="pv-chart-tip-row">
          {r.color && <i style={{ background: r.color }} />}
          <span>{r.label}</span>
          {r.value != null && <b>{r.value}</b>}
        </div>
      ))}
      {error != null && <div className="pv-chart-tip-error">{error}</div>}
      {note != null && <div className="pv-chart-tip-note">{note}</div>}
    </div>
  );
}

/** How a bar is cut, to tell two results of the same colour apart: `split` in two halves, `dashed` in short pieces. */
export type BarMark = 'split' | 'dashed';

type ChartLegendOwn = {
  items: {
    label: ReactNode;
    color?: string;
    /** Hatched instead of a colour, as StatusBars draws a time without anything. */
    hatched?: boolean;
    /** With `color`: the bar's `mark` on StatusBars. */
    mark?: BarMark;
  }[];
  className?: string;
};
/** Series names with their swatches, above or below a chart. */
export function ChartLegend({ items, className, ...rest }: ChartLegendOwn & RootProps<'div', ChartLegendOwn>) {
  return (
    <div {...rest} className={cx('pv-chart-legend', className)}>
      {items.map((it, i) => <span key={i}><i className={it.hatched ? 'pv-hatched' : it.mark && `pv-mark-${it.mark}`} style={it.mark ? { color: it.color } : { background: it.color }} />{it.label}</span>)}
    </div>
  );
}

type ChartEmptyOwn = { children?: ReactNode };
/** Stands in for a chart with nothing to draw. */
export function ChartEmpty({ children, className, ...rest }: ChartEmptyOwn & RootProps<'div', ChartEmptyOwn>) {
  const m = useMessages();
  return <div {...rest} className={cx('pv-chart-empty', className)}>{children ?? m.noDataInRange}</div>;
}

type SparklineOwn = {
  values: number[]; label: string; width?: number; height?: number; color?: string; fill?: string;
};
/** A tiny trend line with its area and an end dot (no axes), e.g. in a table row. */
export function Sparkline({ values, label, width = 120, height = 28, color = 'var(--chart-1)', fill = 'var(--chart-1-fill)', className, ...rest }: SparklineOwn & RootProps<'svg', SparklineOwn>) {
  if (values.length < 2) return <span className={cx('pv-spark-empty', className)} style={{ width }} />;
  const max = Math.max(1, ...values) * 1.05;
  const n = values.length - 1;
  const pts = values.map((v, i) => [+((i * width) / n).toFixed(1), +(height - 3 - (v / max) * (height - 7)).toFixed(1)] as const);
  const line = 'M' + pts.map((p) => p.join(',')).join('L');
  const endY = pts[pts.length - 1]![1];
  return (
    <svg {...rest} className={cx('pv-spark', className)} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <path d={`${line}L${width},${height}L0,${height}Z`} fill={fill} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={width} cy={endY} r={2.5} fill={color} stroke="var(--chart-dot-ring, var(--surface))" strokeWidth={1.5} />
    </svg>
  );
}
