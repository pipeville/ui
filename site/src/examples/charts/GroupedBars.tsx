import { BarChart } from '@pipeville/ui/charts';

const data = [
  { month: 'Jul', estimate: 120, logged: 96 },
  { month: 'Aug', estimate: 140, logged: 151 },
  { month: 'Sep', estimate: 110, logged: 104 },
  { month: 'Oct', estimate: 160, logged: 172 },
  { month: 'Nov', estimate: 150, logged: 133 },
  { month: 'Dec', estimate: 90, logged: 41 },
];

export default function Example() {
  return (
    <BarChart
      label="Estimated and logged hours per month"
      data={data}
      x="month"
      height={200}
      format={(h) => `${h} h`}
      series={[{ key: 'estimate', label: 'Estimated' }, { key: 'logged', label: 'Logged' }]}
      tipNote={(row) => `${Math.round((row.logged / row.estimate) * 100)}% of the estimate`}
    />
  );
}
