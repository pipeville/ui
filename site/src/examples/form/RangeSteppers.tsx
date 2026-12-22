import { useState } from 'react';
import { DateRangePicker, type DateRange } from '@pipeville/ui';

export default function Example() {
  const [range, setRange] = useState<DateRange | null>({ start: '2026-11-01', end: '2026-11-30' });
  return <DateRangePicker label="Period" steppers value={range} onChange={setRange} max="2026-12-22" today="2026-12-22" />;
}
