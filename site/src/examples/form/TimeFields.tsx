import { useState } from 'react';
import { DateTimeField, FormGrid, TimeField } from '@pipeville/ui';

export default function Example() {
  const [opens, setOpens] = useState<string | null>('09:00');
  const [publish, setPublish] = useState<string | null>('2026-12-22T16:30:00.000Z');
  return (
    <FormGrid className="pv-w-full">
      <TimeField label="Opens at" value={opens} onChange={setOpens} />
      <DateTimeField label="Publish" hint="Warsaw time" locale="en-GB" timeZone="Europe/Warsaw" value={publish} onChange={setPublish} clearable />
    </FormGrid>
  );
}
