import { ChartEmpty, ChartLegend, ChartTooltip, Sparkline } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="stack gap-16 w-full">
      <ChartLegend items={[{ label: 'Visitors', color: 'var(--chart-1)' }, { label: 'Previous period', color: 'var(--chart-2)' }, { label: 'Errors', color: 'var(--chart-bad)' }]} />
      <div className="flex wrap items-start gap-24">
        <ChartTooltip
          title="Tue 8 Dec, 14:00"
          rows={[{ label: 'Visitors', value: '1,204', color: 'var(--chart-1)' }, { label: 'Previous', value: '1,087', color: 'var(--chart-2)' }]}
          note="+10.8%"
        />
        <ChartTooltip title="14:32:05" rows={[{ label: 'Response', value: '— ms', color: 'var(--chart-bad)' }]} error="connection refused" />
        <span className="inline-flex items-center gap-8 text-sm muted">
          <Sparkline values={[4, 6, 5, 9, 7, 11, 10, 14]} label="Visitors, last 8 days" /> last 8 days
        </span>
      </div>
      <div className="card chart-demo-empty"><ChartEmpty /></div>
    </div>
  );
}
