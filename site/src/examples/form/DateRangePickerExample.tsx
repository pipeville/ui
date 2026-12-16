import { useState } from 'react';
import { DateRangePicker, rangePresets, type DateRange } from '@pipeville/ui';

export default function Example() {
  const [range, setRange] = useState<DateRange | null>(() => rangePresets[3]!.value(new Date().toISOString().slice(0, 10)));
  return <DateRangePicker label="Period" value={range} onChange={setRange} />;
}
