import { useState } from 'react';
import { FormGrid, NumberField, Text } from '@pipeville/ui';

export default function Example() {
  const [net, setNet] = useState<number | null>(1234567);
  const [polish, setPolish] = useState<number | null>(1234567);
  const [hours, setHours] = useState<number | null>(7.5);
  return (
    <FormGrid className="pv-w-full">
      <NumberField label="Net, in cents" locale="en-US" value={net} onChange={setNet} scale={100} prefix="$" />
      <NumberField label="The same amount in Polish" locale="pl" value={polish} onChange={setPolish} scale={100} suffix="zł" hint="1,234 is refused: the comma is the decimal mark here." />
      <NumberField label="Hours" value={hours} onChange={setHours} decimals={2} min={0} max={24} />
      <FormGrid.Full><Text tone="muted" size="sm">Values: {String(net)}, {String(polish)}, {String(hours)}</Text></FormGrid.Full>
    </FormGrid>
  );
}
