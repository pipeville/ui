import { useState, type CSSProperties, type ReactNode } from 'react';
import { numberFormat } from '../internal/format.js';
import { cx, useMessages, useUI } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';
import { ChartTooltip, type DotTone } from './data.js';

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);

/* ---------- Swatch ---------- */

type SwatchOwn = { color: string; shape?: 'square' | 'dot'; className?: string };
/** A small colour square (or dot) in front of a series, channel or category name. Decorative: the name says it. */
export function Swatch({ color, shape = 'square', className, style, ...rest }: SwatchOwn & RootProps<'span', SwatchOwn>) {
  return <span {...rest} className={cx('pv-swatch', shape === 'dot' && 'pv-swatch-dot', className)} aria-hidden="true" style={{ background: color, ...style }} />;
}

/* ---------- Meter ---------- */

export type MeterTone = 'accent' | 'ok' | 'warn' | 'bad' | 'off';

/** The tone for a share of a limit: ok below `warnAt`, warn from it, bad from 1 (warn if going over is allowed). */
export function meterTone(share: number | null | undefined, { warnAt = 0.8, hardLimit = true }: { warnAt?: number; hardLimit?: boolean } = {}): MeterTone {
  if (share == null || !Number.isFinite(share)) return 'off';
  return share >= 1 ? (hardLimit ? 'bad' : 'warn') : share >= warnAt ? 'warn' : 'ok';
}

type MeterOwn = {
  value: number | null | undefined; max?: number; tone?: MeterTone; label?: string; size?: 'sm'; className?: string;
};
/**
 * A usage or progress bar: `value` of `max` (default 1). Give `label` when the bar stands alone; without one it
 * is decorative (the numbers beside it say it). `size="sm"` is the thin bar for table cells.
 */
export function Meter({ value, max = 1, tone = 'accent', label, size, className, ...rest }: MeterOwn & RootProps<'span', MeterOwn>) {
  const m = useMessages();
  const share = value == null ? 0 : clamp01(value / max);
  const a11y = !label
    ? { 'aria-hidden': true as const }
    : value == null
      ? { role: 'img', 'aria-label': m.noReading(label) }
      : { role: 'meter', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value };
  return (
    <span {...rest} className={cx('pv-meter', size && `pv-meter-${size}`, className)} data-pv="meter" data-tone={tone} {...a11y}>
      {share > 0 && <span className="pv-meter-fill" style={{ width: `${share * 100}%` }} />}
    </span>
  );
}

type MeterStatOwn = {
  label: ReactNode; badge?: ReactNode;
  /** The used amount as shown, e.g. "12.4k" or a link. */
  value: ReactNode;
  /** Text after the value, e.g. "/ 100k this month". */
  limit?: ReactNode;
  /** What the bar draws. */
  bar: { value: number | null | undefined; max: number };
  /** Default: meterTone of value / max. */
  tone?: MeterTone;
  note?: ReactNode; className?: string;
};
/**
 * A Meter with its figures: the name (and a badge) on top, the used amount and limit, the bar, and a note.
 * For plan limits, quotas and disk use; lay several out in a Grid.
 */
export function MeterStat({ label, badge, value, limit, bar, tone, note, className, ...rest }: MeterStatOwn & RootProps<'div', MeterStatOwn>) {
  const t = tone ?? meterTone(bar.value == null ? null : bar.value / bar.max);
  return (
    <div {...rest} className={cx('pv-meter-stat', className)} data-pv="meter-stat">
      <div className="pv-meter-stat-head"><span>{label}</span>{badge}</div>
      <div className="pv-meter-stat-figure"><span className="pv-meter-stat-value">{value}</span>{limit != null && <span className="pv-meter-stat-limit"> {limit}</span>}</div>
      <Meter value={bar.value} max={bar.max} tone={t} label={typeof label === 'string' ? label : undefined} />
      {note != null && <div className="pv-meter-stat-note">{note}</div>}
    </div>
  );
}

/* ---------- BarList ---------- */

export interface BarListItem {
  key: string;
  label: ReactNode;
  /** The value as shown, e.g. "1,204". */
  value: ReactNode;
  /** Bar length: this row's share of the longest (0–1). */
  share: number;
  /** A second figure before the value, e.g. "34%". */
  pct?: ReactNode;
  /** Small mono text after the label (a code, a path). */
  sub?: ReactNode;
  /** A colour swatch before the label. */
  color?: string;
  /** Full text for the tooltip when the label is cut off. */
  title?: string;
}

type BarListOwn = {
  items: BarListItem[];
  onSelect?: (key: string) => void;
  active?: string | null;
  tone?: 'accent' | 'neutral';
  /** Labels in the mono font (paths, codes). */
  mono?: boolean;
  /** Max height in px before it scrolls. */
  max?: number;
  label?: string;
  empty?: ReactNode;
  className?: string;
};
/**
 * Ranked rows with a proportional bar behind each: top pages, sources, referrers. With `onSelect` every row
 * is a button (e.g. to filter by it); `active` highlights the picked one. `tone="neutral"` draws grey bars.
 * `max` caps the height and scrolls (an "all" list).
 */
export function BarList({ items, onSelect, active, tone = 'accent', mono, max, label, empty, className, style, ...rest }: BarListOwn & RootProps<'ul', BarListOwn>) {
  if (!items.length && empty != null) return <div className={cx('pv-bar-list-empty', className)}>{empty}</div>;
  return (
    <ul {...rest} className={cx('pv-bar-list', tone === 'neutral' && 'pv-bar-list-neutral', mono && 'pv-bar-list-mono', className)} aria-label={label}
      data-pv="bar-list" style={max ? ({ maxHeight: max, ...style } as CSSProperties) : style}>
      {items.map((it) => {
        const inner = (
          <>
            <span className="pv-bar-list-bar" data-part="bar" style={{ width: `${clamp01(it.share) * 100}%` }} />
            {it.color && <Swatch color={it.color} />}
            <span className="pv-bar-list-label" title={it.title}>{it.label}</span>
            {it.sub != null && <span className="pv-bar-list-sub">{it.sub}</span>}
            {it.pct != null && <span className="pv-bar-list-pct">{it.pct}</span>}
            <span className="pv-bar-list-value">{it.value}</span>
          </>
        );
        return (
          <li key={it.key} data-state={active === it.key ? 'active' : undefined}>
            {onSelect ? (
              <button type="button" className="pv-bar-list-row" aria-pressed={active === it.key} onClick={() => onSelect(it.key)}>{inner}</button>
            ) : (
              <div className="pv-bar-list-row">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- StackedBar ---------- */

export interface StackedBarPart {
  key: string;
  label: ReactNode;
  value: number;
  /** Default: the series colours in order. */
  color?: string;
}

type StackedBarOwn = {
  parts: StackedBarPart[];
  /** Accessible name; each part and its share is read out after it. */
  label: string;
  format?: (value: number) => string;
  legend?: boolean;
  size?: 'sm' | 'lg';
  className?: string;
};
/**
 * Shares of a whole in one bar (device split, pass/average/fail, log levels), parts in the given order with
 * a thin surface gap between them, and a legend with each part's value and share.
 */
export function StackedBar({ parts, label, format: ownFormat, legend = true, size, className, ...rest }: StackedBarOwn & RootProps<'div', StackedBarOwn>) {
  const { locale } = useUI();
  const format = ownFormat ?? ((v: number) => numberFormat(locale).format(v));
  const total = parts.reduce((n, p) => n + Math.max(0, p.value), 0);
  const color = (p: StackedBarPart, i: number) => p.color ?? `var(--series-${(i % 6) + 1})`;
  const pct = (v: number) => (total ? `${Math.round((v / total) * 100)}%` : '—');
  return (
    <div {...rest} className={cx('pv-stacked', size && `pv-stacked-${size}`, className)} data-pv="stacked-bar">
      <div className="pv-stacked-bar" role="img" aria-label={`${label}: ${parts.map((p) => `${typeof p.label === 'string' ? p.label : p.key} ${pct(p.value)}`).join(', ')}`}>
        {total > 0 ? parts.map((p, i) => p.value > 0 && (
          <span key={p.key} data-part="segment" style={{ flexGrow: p.value, background: color(p, i) }} title={`${typeof p.label === 'string' ? p.label : p.key}: ${format(p.value)} (${pct(p.value)})`} />
        )) : <span className="pv-stacked-none" />}
      </div>
      {legend && (
        <ul className="pv-stacked-legend">
          {parts.map((p, i) => (
            <li key={p.key}><Swatch color={color(p, i)} /><span>{p.label}</span><b>{pct(p.value)}</b><span className="pv-stacked-value">{format(p.value)}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Heatmap ---------- */

type HeatmapOwn = {
  values: number[][];
  rows: string[];
  /** Column names, used in cell tooltips. */
  cols: string[];
  label: string;
  /** Tooltip for one cell (default "Mon 14 · 120"). */
  describe?: (value: number, row: number, col: number) => string;
  /** Column labels under the grid: which column indexes to label (default: 5 spread evenly). */
  colTicks?: number[];
  /** The key's two ends, or false for no key. */
  legend?: [ReactNode, ReactNode] | false;
  /** Draw empty cells while the values load. */
  loading?: boolean;
  className?: string;
};
/**
 * A grid of cells shaded by value on the theme's ramp (--ramp-0 … --ramp-5), with row and column labels and a
 * Fewer/More key. `values[row][col]`; e.g. visitors by weekday (rows) and hour (columns).
 */
export function Heatmap({ values, rows, cols, label, describe, colTicks, legend: ownLegend, loading, className, style, ...rest }: HeatmapOwn & RootProps<'div', HeatmapOwn>) {
  const { locale, messages: m } = useUI();
  const legend = ownLegend ?? [m.fewer, m.moreOf];
  const max = Math.max(1, ...values.flat());
  const level = (v: number) => (v > 0 ? 1 + Math.min(4, Math.floor((v / max) * 4.999)) : 0);
  const ticks = colTicks ?? [0, 1, 2, 3, 4].map((i) => Math.round((i * (cols.length - 1)) / 4));
  return (
    <div {...rest} className={cx('pv-heatmap', className)} data-pv="heatmap" role="img" aria-label={label} style={{ '--heat-cols': cols.length, ...style } as CSSProperties}>
      {rows.map((r, ri) => (
        <div key={r} className="pv-heat-row">
          <span className="pv-heat-label">{r}</span>
          {cols.map((c, ci) => {
            const v = values[ri]?.[ci] ?? 0;
            return <span key={c} className="pv-heat-cell" data-level={loading ? undefined : level(v)} title={loading ? undefined : describe ? describe(v, ri, ci) : `${r} ${c} · ${numberFormat(locale).format(v)}`} />;
          })}
        </div>
      ))}
      <div className="pv-heat-axis" aria-hidden="true">
        {cols.map((c, ci) => <span key={c}>{ticks.includes(ci) ? c : ''}</span>)}
      </div>
      {legend && (
        <div className="pv-heat-key" aria-hidden="true">
          {legend[0]}{[1, 2, 3, 4, 5].map((l) => <span key={l} className="pv-heat-cell" data-level={l} />)}{legend[1]}
        </div>
      )}
    </div>
  );
}

/* ---------- StatusBars ---------- */

export interface StatusBarsItem {
  key: string;
  /** The bar's colour, as on a StatusDot. `off` is a time without a reading. */
  tone: DotTone;
  /** What the bar stands for: "Tue 16 Dec", "Run 412". The title of its tooltip. */
  label: string;
  /** The reading: "99.98%", "Failed". */
  value?: string;
  /** More about it: "1,440 checks". */
  note?: string;
}

type StatusBarsOwn = {
  /** Oldest first. Give every slot a bar, with tone `off` where there is nothing. */
  items: StatusBarsItem[];
  /** What the bars show as a whole: "Daily uptime, last 90 days". */
  label: string;
  /** md is 24px, lg 48px. */
  size?: 'md' | 'lg';
  /** Words under the two ends: ["90 days ago", "Today"]. */
  ends?: [ReactNode, ReactNode];
  /** Every bar becomes a button: open the day or the run. */
  onSelect?: (key: string) => void;
  className?: string;
};
/**
 * One bar per day, check or run, coloured by how it went: uptime by day, the last deploys. Hovering a bar shows its
 * reading; put the figure that sums them up beside it. The bars share the width, so use as many as fit.
 */
export function StatusBars({ items, label, size = 'md', ends, onSelect, className, ...rest }: StatusBarsOwn & RootProps<'div', StatusBarsOwn>) {
  const [at, setAt] = useState<number | null>(null);
  const shown = at === null ? undefined : items[at];
  const bars = items.map((it, i) => {
    const bar = { className: 'pv-status-bar', 'data-tone': it.tone, 'data-part': 'bar', onMouseEnter: () => setAt(i) };
    return onSelect
      ? <button key={it.key} type="button" {...bar} aria-label={[it.label, it.value, it.note].filter(Boolean).join(', ')} onClick={() => onSelect(it.key)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} />
      : <span key={it.key} {...bar} />;
  });
  return (
    <div {...rest} className={cx('pv-status-bars', `pv-status-bars-${size}`, className)} data-pv="status-bars" data-dense={items.length > 45 ? '' : undefined}>
      {/* eslint-disable-next-line jsx-a11y-x/no-static-element-interactions -- the row has a role either way; it only hides the tooltip */}
      <div className="pv-status-bars-row" role={onSelect ? 'group' : 'img'} aria-label={label} onMouseLeave={() => setAt(null)}>{bars}</div>
      {shown && (
        <ChartTooltip aria-hidden="true" at={{ x: (at! + 0.5) / items.length, above: true }} title={shown.label}
          rows={shown.value || shown.note ? [{ color: `var(--status-bar-${shown.tone})`, label: shown.note ?? shown.value, value: shown.note ? shown.value : undefined }] : []} />
      )}
      {ends && <div className="pv-status-bars-ends"><span>{ends[0]}</span><span>{ends[1]}</span></div>}
    </div>
  );
}
