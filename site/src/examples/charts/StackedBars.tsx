import { BarChart } from '@pipeville/ui/charts';

const data = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
  day,
  desktop: 1200 + ((i * 37) % 9) * 90,
  mobile: 640 + ((i * 13) % 7) * 70,
  tablet: 60 + ((i * 11) % 5) * 22,
}));

export default function Example() {
  return (
    <BarChart
      label="Visitors per day by device"
      data={data}
      x="day"
      layout="stacked"
      height={200}
      series={[
        { key: 'desktop', label: 'Desktop' },
        { key: 'mobile', label: 'Mobile' },
        { key: 'tablet', label: 'Tablet' },
      ]}
    />
  );
}
