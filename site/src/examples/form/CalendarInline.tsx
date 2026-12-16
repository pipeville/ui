import { useState } from 'react';
import { Calendar, Card, CardBody, addDays, todayISO, type DateRange } from '@pipeville/ui';

/** Embedded in a page: two months, a range, custom shortcuts, nothing before today. */
export default function Example() {
  const today = todayISO();
  const [stay, setStay] = useState<DateRange | null>({ start: addDays(today, 7), end: addDays(today, 10) });
  return (
    <Card>
      <CardBody>
        <Calendar mode="range" months={2} label="Stay" value={stay} onChange={setStay} min={today}
          presets={[
            { label: 'This weekend', value: (t) => { const sat = addDays(t, (6 - new Date(`${t}T00:00:00Z`).getUTCDay() + 7) % 7); return { start: sat, end: addDays(sat, 1) }; } },
            { label: 'Next 7 nights', value: (t) => ({ start: t, end: addDays(t, 7) }) },
          ]} />
      </CardBody>
    </Card>
  );
}
