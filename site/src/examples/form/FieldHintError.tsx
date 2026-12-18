import { useState } from 'react';
import { Field } from '@pipeville/ui';

export default function Example() {
  const [name, setName] = useState('Ops');
  const error = /[A-Z]/.test(name) ? 'Use lowercase letters, digits and dashes.' : undefined;
  return (
    <div className="pv-w-full pv-max-w-sm">
      <Field label="Group name" inputClass="pv-mono" value={name} onChange={(e) => setName(e.target.value)}
        error={error} hint="Apps receive it in the groups claim." />
    </div>
  );
}
