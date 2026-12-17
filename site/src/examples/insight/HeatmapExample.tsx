import { Card, CardBody, Heatmap } from '@pipeville/ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'));
// Busy on weekday working hours, quiet at night and on weekends.
const values = DAYS.map((_, d) => HOURS.map((_, h) => Math.round((h >= 8 && h <= 18 ? 60 : 8) * (d < 5 ? 1 : 0.35) * (1 + Math.sin(h / 3 + d) * 0.3))));

export default function Example() {
  return (
    <Card>
      <CardBody>
        <Heatmap
          label="Visitors by weekday and hour"
          rows={DAYS}
          cols={HOURS}
          values={values}
          colTicks={[0, 6, 12, 18, 23]}
          describe={(v, r, c) => `${DAYS[r]} ${HOURS[c]}:00 · ${v} visitors`}
        />
      </CardBody>
    </Card>
  );
}
