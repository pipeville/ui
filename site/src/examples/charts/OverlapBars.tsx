import { BarChart } from '@pipeville/ui/charts';

// Visitors in front of page views, per day. Fixed numbers so the example looks the same every time.
const views = [820, 940, 1120, 1010, 1310, 760, 690, 880, 1040, 1230, 1180, 1420, 810, 720];
const data = views.map((v, i) => ({
  day: `Dec ${i + 1}`,
  views: v,
  visitors: Math.round(v * (0.42 + ((i * 7) % 5) * 0.03)),
}));

export default function Example() {
  return (
    <BarChart
      label="Visitors and page views per day"
      data={data}
      x="day"
      layout="overlap"
      series={[{ key: 'visitors', label: 'Visitors' }, { key: 'views', label: 'Page views' }]}
      table
    />
  );
}
