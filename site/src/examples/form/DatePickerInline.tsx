import { useState } from 'react';
import { Card, DatePicker, KeyValue, SectionHeader } from '@pipeville/ui';

export default function Example() {
  const [start, setStart] = useState<string | null>('2026-10-15');
  const [end, setEnd] = useState<string | null>(null);
  return (
    <Card width="sm">
      <SectionHeader title="Details" as="h3" />
      <KeyValue label="Start"><DatePicker variant="inline" label="Start" value={start} onChange={setStart} max={end ?? undefined} clearable /></KeyValue>
      <KeyValue label="Deadline"><DatePicker variant="inline" align="end" label="Deadline" value={end} onChange={setEnd} min={start ?? undefined} placeholder="Set a date" presets clearable /></KeyValue>
    </Card>
  );
}
