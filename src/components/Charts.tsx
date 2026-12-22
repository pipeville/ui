import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  Area, AreaChart as RAreaChart, Bar, BarChart as RBarChart, CartesianGrid, Cell, ComposedChart, Line,
  Pie, PieChart as RPieChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { dateTimeFormat, numberFormat } from '../internal/format.js';
import { cx, useLocale, useMessages } from '../ui-context.js';
import { ChartEmpty, ChartLegend, ChartTooltip, chartStyle, type ChartTooltipRow } from './data.js';
import { Disclosure } from './form.js';
import { Table, TableCell, TableHead, TableLinkRow, TableRow } from './Table.js';

/* ---------- Shared ---------- */

/** Turns a number into text for an axis tick or a tooltip. */
export type ChartFormat = (value: number) => string;

/** One plotted value of each row: which key it reads, its name, and (rarely) its own colour and format. */
export interface ChartSeries<T> {
  key: keyof T & string;
  label: string;
  /**
   * Defaults to the theme's series colours in list order (`--series-1` … `--series-6`), so a series keeps
   * its colour when another is hidden only if you keep it in the list. Overlap bars default to --chart-1 / --chart-2.
   */
  color?: string;
  /** Colour of the hovered bar or dot. */
  activeColor?: string;
  /** Tooltip value format for this series (default: the chart's `format`). */
  format?: ChartFormat;
}

/** Most charts have six or fewer series; past six, fold the rest into "Other". */
export const seriesColor = (i: number) => (i < 6 ? `var(--series-${i + 1})` : 'var(--series-other, var(--faint))');

const fullNumber = (locale: string | undefined): ChartFormat => (v) => numberFormat(locale).format(v);
const compactNumber = (locale: string | undefined): ChartFormat => (v) => numberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(v);

const DAY = 86_400_000;
/** Time tick text: a clock time for windows up to 36 hours, a date for longer ones. */
export function timeTick(span: number, locale?: string): (t: number) => string {
  const f = dateTimeFormat(locale, span > 1.5 * DAY ? { month: 'short', day: 'numeric' } : { hour: '2-digit', minute: '2-digit' });
  return (t) => f.format(t);
}
const MIN = 60_000, HOUR = 3_600_000;
const STEPS = [MIN, 5 * MIN, 10 * MIN, 15 * MIN, 30 * MIN, HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 7 * DAY, 14 * DAY, 30 * DAY];
/** Round local times (every 15 min, 3 h, day …) for about `count` ticks between `from` and `to`, none crowding the right edge. */
export function timeTicks(from: number, to: number, count = 6): number[] {
  const span = to - from;
  if (!(span > 0)) return [from];
  const step = STEPS.find((st) => span / st <= count) ?? STEPS[STEPS.length - 1]!;
  const off = new Date(from).getTimezoneOffset() * MIN;
  const out: number[] = [];
  for (let t = Math.ceil((from - off) / step) * step + off; t <= to - span * 0.04; t += step) out.push(t);
  return out;
}
const fullTime = (locale: string | undefined) => dateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Theme values recharts needs as numbers (geometry can't be set from CSS). Read from the chart's own element. */
function useChartGeometry(ref: RefObject<HTMLDivElement | null>) {
  const [g, setG] = useState({ barRadius: 4, barGap: 12 });
  // Measures after every render on purpose (a theme switch re-renders the tree), so it has no dependency list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const num = (name: string, fb: number) => { const n = parseFloat(cs.getPropertyValue(name)); return Number.isFinite(n) ? n : fb; };
    const next = { barRadius: num('--chart-bar-radius', 4), barGap: num('--chart-bar-gap', 12) };
    // Only a change re-renders the chart.
    if (next.barRadius !== g.barRadius || next.barGap !== g.barGap) setG(next);
  });
  return g;
}

interface CartesianProps<T> {
  /** Rows in x order. */
  data: T[];
  /** The key holding each row's x value. */
  x: keyof T & string;
  series: ChartSeries<T>[];
  /** Accessible name, e.g. "Visitors per day". */
  label: string;
  /** Plot height in px (default 220). */
  height?: number;
  /** Tick text for x values. */
  xFormat?: (value: never) => string;
  /** Tick text for y values (default: compact, 12k). */
  yFormat?: ChartFormat;
  /** Tooltip and table values (default: the full number, 12,345). */
  format?: ChartFormat;
  /** Fixed top of the y axis (e.g. 100 for percentages). */
  yMax?: number;
  /** Width of the y axis labels in px (default 40). */
  yWidth?: number;
  /** Tooltip title for a row (default: the formatted x value). */
  tipTitle?: (row: T) => ReactNode;
  /** A line at the foot of the tooltip, e.g. "Click to open". */
  tipNote?: (row: T) => ReactNode;
  /** Series names above the plot (default: when there are two or more series). */
  legend?: boolean;
  /** A "Show as table" disclosure under the chart with every row (the chart's text alternative). Past 360px (`--chart-table-max-height`) it scrolls under its head. */
  table?: boolean;
  /** With `table`: the last row of `data` on top, for the newest reading first. */
  tableReverse?: boolean;
  /** With `table`: the page a row is about. The row links there; leave out (return undefined for) rows without one. */
  tableHref?: (row: T) => string | undefined;
  /** Clicking a bar or a point in time picks its row. */
  onSelect?: (row: T, index: number) => void;
  /** Shown instead of the plot when `data` is empty. */
  empty?: ReactNode;
  className?: string;
  /** Extra recharts elements (ReferenceLine, ReferenceArea …) drawn inside the plot. */
  children?: ReactNode;
}

type AnyFormat = (value: unknown) => string;
const GAP = Symbol('gap');
type Row<T> = T & { [GAP]?: true };

function useTooltip<T>(p: CartesianProps<T>, colors: string[], xText: (v: unknown) => string, extra?: (row: T) => ChartTooltipRow[], reverse?: boolean) {
  const locale = useLocale();
  const fmt = p.format ?? fullNumber(locale);
  return ({ active, payload }: { active?: boolean; payload?: readonly { payload?: unknown }[] }) => {
    const row = payload?.[0]?.payload as Row<T> | undefined;
    if (!active || !row || row[GAP]) return null;
    const rows: ChartTooltipRow[] = p.series.map((s, i) => {
      const v = row[s.key] as unknown;
      return { label: s.label, value: typeof v === 'number' ? (s.format ?? fmt)(v) : '—', color: colors[i] };
    });
    if (reverse) rows.reverse();
    return (
      <ChartTooltip
        title={p.tipTitle ? p.tipTitle(row) : xText(row[p.x])}
        rows={[...rows, ...(extra?.(row) ?? [])]}
        note={p.tipNote?.(row)}
      />
    );
  };
}

function ChartTable<T>({ p, xText }: { p: CartesianProps<T>; xText: (v: unknown) => string }) {
  const locale = useLocale();
  const m = useMessages();
  const fmt = p.format ?? fullNumber(locale);
  const cols = `minmax(120px, 1.4fr) ${p.series.map(() => 'minmax(80px, 1fr)').join(' ')}`;
  return (
    <Disclosure summary={m.showAsTable} className="pv-chart-table">
      <Table label={p.label} columns={cols} bare>
        <TableHead columns={['', ...p.series.map((s) => s.label)]} align={Object.fromEntries(p.series.map((_, i) => [i + 1, 'end']))} />
        {(p.tableReverse ? [...p.data].reverse() : p.data).map((row, r) => {
          const href = p.tableHref?.(row);
          const cells = (
            <>
              <TableCell tone="muted">{xText(row[p.x])}</TableCell>
              {p.series.map((s) => {
                const v = row[s.key] as unknown;
                return <TableCell key={s.key} align="end" numeric>{typeof v === 'number' ? (s.format ?? fmt)(v) : '—'}</TableCell>;
              })}
            </>
          );
          return href === undefined ? <TableRow key={r}>{cells}</TableRow> : <TableLinkRow key={r} href={href}>{cells}</TableLinkRow>;
        })}
      </Table>
    </Disclosure>
  );
}

function Frame<T>({ p, colors, xText, frameRef, kind, children }: {
  p: CartesianProps<T>; colors: string[]; xText: (v: unknown) => string; frameRef: RefObject<HTMLDivElement | null>; kind: 'line' | 'area' | `bar pv-chart-${NonNullable<BarChartProps<T>['layout']>}`; children: ReactNode;
}) {
  const legend = p.legend ?? p.series.length > 1;
  return (
    <div ref={frameRef} className={cx('pv-chart', `pv-chart-${kind}`, p.onSelect && 'pv-chart-click', p.className)} data-pv="chart">
      {legend && <ChartLegend className="pv-chart-legend" items={p.series.map((s, i) => ({ label: s.label, color: colors[i]! }))} />}
      {p.data.length ? (
        <div className="pv-chart-plot" role="img" aria-label={p.label} style={{ height: p.height ?? 220 }}>
          <ResponsiveContainer width="100%" height="100%">{children as never}</ResponsiveContainer>
        </div>
      ) : (
        <ChartEmpty>{p.empty}</ChartEmpty>
      )}
      {p.table && p.data.length > 0 && <ChartTable p={p} xText={xText} />}
    </div>
  );
}

const pick = <T,>(p: CartesianProps<T>, rows: readonly T[]) => (state: { activeTooltipIndex?: unknown }) => {
  const i = Number(state.activeTooltipIndex);
  const row = rows[i] as Row<T> | undefined;
  if (p.onSelect && row && !row[GAP]) p.onSelect(row, p.data.indexOf(row));
};

/** Round y ticks from 0 to just above `max`: about four steps of 1, 2, 2.5 or 5 × 10ⁿ. */
export function valueTicks(max: number, steps = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / steps;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((st) => st >= raw)!;
  const out = [0];
  while (out[out.length - 1]! < max - 1e-9) out.push(+(out.length * step).toPrecision(12));
  return out;
}

/** The highest value drawn: per row, the sum of the series when stacked, else the largest (plus extra keys such as a band's top). */
function dataMax<T>(data: T[], keys: (keyof T)[], stacked?: boolean) {
  let max = 0;
  for (const row of data) {
    const vs = keys.map((k) => Number(row[k]) || 0);
    max = Math.max(max, stacked ? vs.reduce((a, b) => a + b, 0) : Math.max(...vs));
  }
  return max;
}

const axes = <T,>(p: CartesianProps<T>, locale: string | undefined, xTick: ((v: never) => string) | undefined, top: number, time?: { domain: [number, number] }) => [
  <CartesianGrid key="grid" vertical={false} stroke={chartStyle.grid} />,
  <XAxis key="x" dataKey={p.x as never} tick={chartStyle.tick} tickLine={false} axisLine={{ stroke: chartStyle.axis }} tickFormatter={xTick as never}
    interval={time ? 0 : 'preserveStartEnd'} minTickGap={time ? 48 : 24} {...(time ? { type: 'number' as const, scale: 'time' as const, domain: time.domain, ticks: timeTicks(...time.domain) } : {})} />,
  <YAxis key="y" tick={chartStyle.tick} tickLine={false} axisLine={false} width={p.yWidth ?? 40} tickFormatter={p.yFormat ?? compactNumber(locale)}
    ticks={valueTicks(p.yMax ?? top)} domain={[0, p.yMax ?? valueTicks(top).at(-1)!]} allowDataOverflow={p.yMax != null} />,
];

/* ---------- BarChart ---------- */

export interface BarChartProps<T> extends CartesianProps<T> {
  /**
   * How several series share a slot: side by side (`grouped`), on top of each other (`stacked`), or the first
   * series in front of the second in the same bar (`overlap`, e.g. visitors in front of views).
   */
  layout?: 'grouped' | 'stacked' | 'overlap';
}

/** Bars per category or time bucket, in the theme's chart style, with a tooltip on every bar. */
export function BarChart<T>(p: BarChartProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const g = useChartGeometry(ref);
  const locale = useLocale();
  const layout = p.layout ?? 'grouped';
  const overlap = layout === 'overlap';
  const colors = p.series.map((s, i) => s.color ?? (overlap ? (i === 0 ? 'var(--chart-1)' : 'var(--chart-2)') : seriesColor(i)));
  // The --chart-N-active pair only fits the --chart-N colours; any other colour just dims a little on hover.
  const active = p.series.map((s, i) => s.activeColor ?? (overlap && !s.color && i < 2 ? `var(--chart-${i + 1}-active)` : undefined));
  const xText = (p.xFormat ?? String) as AnyFormat;
  const tip = useTooltip(p, colors, xText, undefined, layout === 'stacked');
  const r = g.barRadius;
  const last = p.series.length - 1;
  // Overlap: the back series is drawn first on its own axis, the front one over it on a hidden twin.
  const order = overlap ? [...p.series.keys()].reverse() : [...p.series.keys()];
  return (
    <Frame p={p} colors={colors} xText={xText} frameRef={ref} kind={`bar pv-chart-${layout}`}>
      <RBarChart data={p.data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap={`${g.barGap}%`} barGap={2} onClick={pick(p, p.data)}>
        {axes(p, locale, p.xFormat, dataMax(p.data, p.series.map((s) => s.key), layout === 'stacked'))}
        {overlap && <XAxis xAxisId="front" dataKey={p.x as never} hide />}
        <Tooltip cursor={{ fill: chartStyle.cursor, stroke: 'none', radius: r } as never} isAnimationActive={false} content={tip as never} />
        {order.map((i) => {
          const s = p.series[i]!;
          const radius: [number, number, number, number] = layout === 'stacked' && i !== last ? [0, 0, 0, 0] : [r, r, 0, 0];
          return (
            <Bar key={s.key} dataKey={s.key as never} name={s.label} fill={colors[i]} radius={radius} isAnimationActive={false}
              stackId={layout === 'stacked' ? 'stack' : undefined} xAxisId={overlap && i === 0 ? 'front' : undefined}
              activeBar={active[i] ? { fill: active[i] } : { fillOpacity: 0.82 }} />
          );
        })}
        {p.children}
      </RBarChart>
    </Frame>
  );
}

/* ---------- LineChart and AreaChart ---------- */

interface TimeProps<T> extends CartesianProps<T> {
  /** x values are times in ms: a time scale, gaps by `gap`, clock or date ticks by span. */
  time?: boolean;
  /** With `time`: the window shown (default: first to last row), so an empty stretch stays visible. */
  domain?: [number, number];
  /** With `time`: break the line where two rows are further apart than this many ms, instead of bridging. */
  gap?: number;
  /** Rows to flag with a dot in the danger colour on the first series (failed checks, deploys …). */
  markers?: (row: T) => boolean;
  /** Smooth (`monotone`, default) or straight (`linear`) segments. */
  curve?: 'monotone' | 'linear' | 'step';
  /** Draws the line in once on mount. Off by default: charts that refresh shouldn't replay it. */
  animate?: boolean;
}

/** Inserts an empty row in every gap wider than `gap`, so lines break there. */
function withGaps<T>(data: T[], x: keyof T, keys: (keyof T)[], gap?: number): Row<T>[] {
  if (!gap) return data as Row<T>[];
  const out: Row<T>[] = [];
  data.forEach((row, i) => {
    const prev = data[i - 1];
    if (prev && Number(row[x]) - Number(prev[x]) > gap) {
      const hole = { [x]: (Number(row[x]) + Number(prev[x])) / 2, [GAP]: true } as Row<T>;
      for (const k of keys) (hole as Record<keyof T, unknown>)[k] = null;
      out.push(hole);
    }
    out.push(row as Row<T>);
  });
  return out;
}

function useTimeSetup<T>(p: TimeProps<T>, colors: string[]) {
  const locale = useLocale();
  const rows = useMemo(() => withGaps(p.data, p.x, p.series.map((s) => s.key), p.time ? p.gap : undefined), [p.data, p.x, p.series, p.time, p.gap]);
  const xs = p.data.map((r) => Number(r[p.x]));
  const domain: [number, number] = p.domain ?? (xs.length ? [Math.min(...xs), Math.max(...xs)] : [0, 0]);
  const span = domain[1] - domain[0];
  const xTick = p.xFormat ?? (p.time ? (timeTick(span, locale) as (v: never) => string) : undefined);
  const xText = (p.xFormat ?? (p.time ? (v: number) => fullTime(locale).format(v) : String)) as AnyFormat;
  const marks = p.markers ? p.data.filter(p.markers) : [];
  const dots = marks.map((row) => {
    const v = row[p.series[0]!.key] as unknown;
    return typeof v === 'number' ? (
      <ReferenceDot key={`m${String(row[p.x])}`} x={row[p.x] as never} y={v} r={3.5} fill="var(--chart-bad)" stroke={chartStyle.dotRing} strokeWidth={2} />
    ) : null;
  });
  const time = p.time ? { domain } : undefined;
  return { rows, xTick, xText, dots, time, colors };
}

/** A dot only where a point stands alone (both neighbours empty), so a lone reading between gaps still shows. */
const loneDot = <T,>(rows: Row<T>[], key: keyof T, color: string) => (props: { cx?: number; cy?: number; index?: number }) => {
  const i = props.index ?? -1;
  const nil = (r?: Row<T>) => !r || r[key] == null;
  const show = props.cx != null && props.cy != null && !nil(rows[i]) && nil(rows[i - 1]) && nil(rows[i + 1]);
  return <circle key={`d${i}`} cx={props.cx} cy={props.cy} r={show ? 2.5 : 0} fill={color} />;
};

const activeDot = (color: string) => ({ r: 4, strokeWidth: 2, stroke: chartStyle.dotRing, fill: color });
const lineCursor = { stroke: 'var(--chart-crosshair, var(--faint))', strokeOpacity: 0.5, strokeDasharray: '3 3' };

export interface LineChartProps<T> extends TimeProps<T> {
  /** A shaded low–high range behind the first series (e.g. min and max of each bucket). */
  band?: { lo: keyof T & string; hi: keyof T & string; label?: string };
  /** A ringed dot on the last point of each series (default: on for a single series). */
  lastDot?: boolean;
}

/** One or more lines over categories or time; with `time` and `gap`, missing stretches stay empty. */
export function LineChart<T>(p: LineChartProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const colors = p.series.map((s, i) => s.color ?? seriesColor(i));
  const t = useTimeSetup(p, colors);
  const locale = useLocale();
  const m = useMessages();
  const fmt = p.format ?? fullNumber(locale);
  const band = p.band;
  const tip = useTooltip(p, colors, t.xText, band ? (row) => {
    const lo = row[band.lo] as unknown, hi = row[band.hi] as unknown;
    return typeof lo === 'number' && typeof hi === 'number' ? [{ label: band.label ?? m.lowHigh, value: `${fmt(lo)} – ${fmt(hi)}` }] : [];
  } : undefined);
  const lastDot = p.lastDot ?? p.series.length === 1;
  const lastRow = p.data[p.data.length - 1];
  return (
    <Frame p={p} colors={colors} xText={t.xText} frameRef={ref} kind="line">
      <ComposedChart data={t.rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }} onClick={pick(p, t.rows)}>
        {axes(p, locale, t.xTick, dataMax(p.data, [...p.series.map((s) => s.key), ...(band ? [band.hi] : [])]), t.time)}
        <Tooltip cursor={lineCursor} isAnimationActive={false} content={tip as never} />
        {band && (
          <Area dataKey={(row: Row<T>) => (row[band.lo] == null ? null : [row[band.lo], row[band.hi]]) as never} stroke="none"
            fill="var(--chart-band, var(--chart-1-fill))" isAnimationActive={false} activeDot={false} className="pv-chart-band" />
        )}
        {p.series.map((s, i) => (
          <Line key={s.key} dataKey={s.key as never} name={s.label} stroke={colors[i]} type={p.curve ?? 'monotone'} strokeWidth={2}
            dot={loneDot(t.rows, s.key, colors[i]!) as never} activeDot={activeDot(colors[i]!)} connectNulls={false}
            isAnimationActive={!!p.animate} animationDuration={700} animationEasing="ease-out" />
        ))}
        {lastDot && lastRow && p.series.map((s, i) => typeof lastRow[s.key] === 'number' && (
          <ReferenceDot key={`last-${s.key}`} x={lastRow[p.x] as never} y={lastRow[s.key] as never} r={4} fill={colors[i]} stroke={chartStyle.dotRing} strokeWidth={2} />
        ))}
        {t.dots}
        {p.children}
      </ComposedChart>
    </Frame>
  );
}

export interface AreaChartProps<T> extends TimeProps<T> {
  /** Stack the series on top of each other (shares of a total over time). */
  stacked?: boolean;
}

/** Lines with a soft fill under them: volume over time. Several series overlap, or stack with `stacked`. */
export function AreaChart<T>(p: AreaChartProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const id = useId().replace(/:/g, '');
  const colors = p.series.map((s, i) => s.color ?? seriesColor(i));
  const t = useTimeSetup(p, colors);
  const tip = useTooltip(p, colors, t.xText, undefined, p.stacked);
  return (
    <Frame p={p} colors={colors} xText={t.xText} frameRef={ref} kind="area">
      <RAreaChart data={t.rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }} onClick={pick(p, t.rows)}>
        <defs>
          {p.series.map((s, i) => (
            <linearGradient key={s.key} id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors[i]} className={p.stacked ? 'pv-chart-fill-stack' : 'pv-chart-fill-top'} />
              <stop offset="100%" stopColor={colors[i]} className={p.stacked ? 'pv-chart-fill-stack' : 'pv-chart-fill-bottom'} />
            </linearGradient>
          ))}
        </defs>
        {axes(p, locale, t.xTick, dataMax(p.data, p.series.map((s) => s.key), p.stacked), t.time)}
        <Tooltip cursor={lineCursor} isAnimationActive={false} content={tip as never} />
        {p.series.map((s, i) => (
          <Area key={s.key} dataKey={s.key as never} name={s.label} stroke={colors[i]} fill={`url(#${id}-${i})`} type={p.curve ?? 'monotone'}
            strokeWidth={2} stackId={p.stacked ? 'stack' : undefined} connectNulls={false} dot={loneDot(t.rows, s.key, colors[i]!) as never}
            activeDot={activeDot(colors[i]!)} isAnimationActive={!!p.animate} animationDuration={700} animationEasing="ease-out" />
        ))}
        {t.dots}
        {p.children}
      </RAreaChart>
    </Frame>
  );
}

/* ---------- PieChart ---------- */

export interface PieSlice {
  key: string;
  label: string;
  value: number;
  /** Defaults to the series colours in order. */
  color?: string;
}

export interface PieChartProps {
  /** Slices in the order to draw them, clockwise from the top. Fold small ones into "Other" past six. */
  data: PieSlice[];
  /** Accessible name; the slices and values are read out after it. */
  label: string;
  /** Value text (default: the full number). */
  format?: ChartFormat;
  /** Diameter in px (default 180). */
  size?: number;
  /** Size of the hole as a share of the radius: 0 for a pie (default 0.62, a donut). */
  hole?: number;
  /** Content in the hole, e.g. the total. */
  center?: ReactNode;
  /** A legend beside the chart with each slice's value and share (default true). */
  legend?: boolean;
  /** Shown instead of the chart when every value is 0. */
  empty?: ReactNode;
  className?: string;
}

/** Shares of a whole as a donut (or a pie), slices parted by a thin surface gap, with a legend of values. */
export function PieChart({ data, label, format: ownFormat, size = 180, hole = 0.62, center, legend = true, empty, className }: PieChartProps) {
  const locale = useLocale();
  const m = useMessages();
  const format = ownFormat ?? fullNumber(locale);
  const total = data.reduce((n, d) => n + d.value, 0);
  const colors = data.map((d, i) => d.color ?? seriesColor(i));
  const pct = (v: number) => (total ? `${Math.round((v / total) * 100)}%` : '—');
  if (!total) return <ChartEmpty>{empty}</ChartEmpty>;
  return (
    <div className={cx('pv-chart pv-pie', className)} data-pv="chart">
      <div className="pv-pie-plot" style={{ width: size, height: size }} role="img"
        aria-label={`${label}: ${data.map((d) => `${d.label} ${format(d.value)} (${pct(d.value)})`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <RPieChart>
            <Pie data={data} dataKey="value" nameKey="label" innerRadius={`${hole * 100}%`} outerRadius="100%" startAngle={90} endAngle={-270}
              isAnimationActive={false} className="pv-pie-slices">
              {data.map((d, i) => <Cell key={d.key} fill={colors[i]} />)}
            </Pie>
            <Tooltip isAnimationActive={false} content={({ active, payload }) => {
              const d = payload?.[0]?.payload as PieSlice | undefined;
              if (!active || !d) return null;
              return <ChartTooltip title={d.label} rows={[{ label: m.shareOfAll(pct(d.value)), value: format(d.value), color: colors[data.indexOf(d)] }]} />;
            }} />
          </RPieChart>
        </ResponsiveContainer>
        {center != null && hole > 0 && <div className="pv-pie-center">{center}</div>}
      </div>
      {legend && (
        <ul className="pv-pie-legend">
          {data.map((d, i) => (
            <li key={d.key}>
              <i style={{ background: colors[i] }} />
              <span className="pv-pie-label">{d.label}</span>
              <b>{format(d.value)}</b>
              <span className="pv-pie-pct">{pct(d.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
