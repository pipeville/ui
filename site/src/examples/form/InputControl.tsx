import { useState } from 'react';
import { Field, Input, Text } from '@pipeville/ui';

export default function Example() {
  const [pw, setPw] = useState('');
  return (
    <div className="pv-w-full pv-max-w-sm">
      <Field label="New password" control={(p) => (
        <>
          <Input {...p} type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
          {pw && <Text size="sm" tone={pw.length >= 10 ? 'ok' : 'muted'}>{pw.length} characters{pw.length >= 10 ? ' · long enough' : ''}</Text>}
        </>
      )} />
    </div>
  );
}
