import { AreaChart } from '@pipeville/ui/charts';

const data = Array.from({ length: 30 }, (_, i) => ({
  day: `Nov ${i + 1}`,
  direct: 300 + ((i * 31) % 11) * 18,
  search: 220 + ((i * 17) % 9) * 22,
  social: 90 + ((i * 7) % 6) * 15,
}));

export default function Example() {
  return (
    <AreaChart
      label="Visits by source per day"
      data={data}
      x="day"
      stacked
      curve="linear"
      height={200}
      series={[
        { key: 'direct', label: 'Direct' },
        { key: 'search', label: 'Search' },
        { key: 'social', label: 'Social' },
      ]}
    />
  );
}
