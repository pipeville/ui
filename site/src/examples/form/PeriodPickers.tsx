import { useState } from 'react';
import { PeriodPicker, Row, Stack, Text, formatRange, periodRange } from '@pipeville/ui';

export default function Example() {
  const [month, setMonth] = useState('2026-03');
  const [quarter, setQuarter] = useState('2026-Q1');
  const [year, setYear] = useState('2026');
  return (
    <Stack>
      <Row wrap>
        <PeriodPicker label="Month" value={month} onChange={setMonth} steppers max="2026-06"
          marks={{ '2026-01': { tone: 'ok', label: 'Closed' }, '2026-02': { tone: 'ok', label: 'Closed' }, '2026-03': { tone: 'warn', label: 'Open' } }} />
        <PeriodPicker label="Quarter" unit="quarter" value={quarter} onChange={setQuarter} steppers />
        <PeriodPicker label="Year" unit="year" value={year} onChange={setYear} size="sm" />
      </Row>
      <Text tone="muted" size="sm">The quarter runs {formatRange(periodRange(quarter))}.</Text>
    </Stack>
  );
}
