import { useState } from 'react';
import { DateField, FormGrid } from '@pipeville/ui';

export default function Example() {
  const [issued, setIssued] = useState<string | null>('2026-03-14');
  const [due, setDue] = useState<string | null>(null);
  return (
    <FormGrid className="pv-w-full">
      <DateField label="Issued" locale="en-GB" value={issued} onChange={setIssued} hint="Day first: type 3/4 for 3 April." />
      <DateField label="Due" locale="en-US" value={due} onChange={setDue} min={issued ?? undefined} referenceDate={issued ?? undefined} clearable presets hint="Month first: type 3/4 for March 4." />
    </FormGrid>
  );
}
