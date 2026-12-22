import { Card, CardBody, ChartLegend, SectionHeader, Stack, StatusBars, useToast, type StatusBarsItem } from '@pipeville/ui';

const MIN = 60_000;
const START = new Date(2026, 11, 22, 0, 0).getTime();
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
// A run every 10 minutes for 12 hours; the collector was off from 04:20 to 06:50, and three runs went wrong.
const RUNS: StatusBarsItem[] = Array.from({ length: 73 }, (_, i) => i).filter((i) => i < 27 || i > 40).map((i) => {
  const at = START + i * 10 * MIN;
  const tone = i === 26 ? 'bad' : i === 58 || i === 12 ? 'warn' : 'ok';
  if (i === 12) return { key: String(i), at, tone, mark: 'split' as const, label: `Run ${800 + i} · ${clock.format(at)}`, value: '0.4s', note: 'Interrupted by a restart' };
  return { key: String(i), at, tone, label: `Run ${800 + i} · ${clock.format(at)}`, value: '1.2s', note: { ok: 'Done', bad: 'Failed: the server closed the connection before the last page arrived, https://api.example.com/v1/projects?cursor=eyJwYWdlIjo0MSwic29ydCI6InVwZGF0ZWRfYXQifQ', warn: 'Partial' }[tone] };
});

export default function Example() {
  const toast = useToast();
  return (
    <Card className="pv-w-full">
      <SectionHeader title="Collector runs" />
      <CardBody>
        <Stack gap={12}>
          <StatusBars time size="lg" label="Collector runs, last 12 hours" items={RUNS} domain={[START, START + 12 * 60 * MIN]} gap={30 * MIN}
            gapLabel="Nothing ran" onSelect={(run) => toast(`Open run ${800 + Number(run)}`)} />
          <ChartLegend items={[{ label: 'Done', color: 'var(--ok-dot)' }, { label: 'Partial', color: 'var(--warn)' }, { label: 'Interrupted', color: 'var(--warn)', mark: 'split' }, { label: 'Failed', color: 'var(--danger-ring)' }, { label: 'Nothing ran', hatched: true }]} />
        </Stack>
      </CardBody>
    </Card>
  );
}
