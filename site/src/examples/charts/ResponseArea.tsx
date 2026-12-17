import { AreaChart } from '@pipeville/ui/charts';

// Response time of a monitor, a check every 5 minutes; two checks failed.
const start = Date.UTC(2026, 11, 16, 0, 0);
const data = Array.from({ length: 96 }, (_, i) => {
  const ok = i !== 41 && i !== 77;
  return { t: start + i * 300_000, ms: Math.round(180 + 60 * Math.sin(i / 7) + ((i * 29) % 40) + (ok ? 0 : 420)), ok };
});

export default function Example() {
  return (
    <AreaChart
      label="Response time, last 8 hours"
      data={data}
      x="t"
      time
      markers={(row) => !row.ok}
      format={(v) => `${v} ms`}
      series={[{ key: 'ms', label: 'Response' }]}
      tipNote={(row) => (row.ok ? undefined : 'Check failed')}
      height={180}
    />
  );
}
