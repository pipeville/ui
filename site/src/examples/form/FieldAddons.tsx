import { useState } from 'react';
import { Button, Field, IGlobe, Input, Select, Stack } from '@pipeville/ui';

export default function Example() {
  const [unit, setUnit] = useState('min');
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-md">
      <Field label="Site address" start="https://" placeholder="example.com" defaultValue="harbour.coffee" />
      <Field label="Domain" start={<IGlobe size={15} />} end={<Button size="xs" variant="secondary">Check</Button>} defaultValue="harbour.coffee" error="This domain points somewhere else." />
      <Field label="Check every" inputMode="numeric" defaultValue="5"
        end={<Select aria-label="Unit" size="sm" value={unit} onChange={setUnit} options={[{ value: 'min', label: 'minutes' }, { value: 'h', label: 'hours' }]} />} />
      <Input aria-label="Memory" size="sm" end="MB" defaultValue="512" />
    </Stack>
  );
}
