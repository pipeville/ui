import { useState } from 'react';
import { Field, Stack } from '@pipeville/ui';

export default function Example() {
  const [name, setName] = useState('Maya Lindqvist');
  return (
    <Stack gap={16} className="w-full max-w-sm">
      <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      <Field label="Email" type="email" placeholder="you@pipeville.io" />
    </Stack>
  );
}
