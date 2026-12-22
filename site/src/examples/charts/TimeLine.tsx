import { LineChart } from '@pipeville/ui/charts';

// CPU every 10 minutes over 12 hours, with min–max per bucket and a stretch where the agent was down.
const start = Date.UTC(2026, 11, 16, 6, 0);
const step = 10 * 60_000;
const data = Array.from({ length: 72 }, (_, i) => {
  const v = 32 + 18 * Math.sin(i / 9) + ((i * 17) % 7);
  return { t: start + i * step, cpu: Math.round(v), lo: Math.round(v - 6 - (i % 4)), hi: Math.round(v + 8 + (i % 5)) };
}).filter((_, i) => i < 30 || i > 41);

export default function Example() {
  return (
    <LineChart
      label="CPU use, last 12 hours"
      data={data}
      x="t"
      time
      gap={step * 2.5}
      domain={[start, start + 71 * step]}
      yMax={100}
      yFormat={(v) => `${v}%`}
      format={(v) => `${v}%`}
      series={[{ key: 'cpu', label: 'CPU' }]}
      band={{ lo: 'lo', hi: 'hi' }}
      height={180}
      table
      tableReverse
    />
  );
}
