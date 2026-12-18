import { useState } from 'react';
import { DigitsInput, Fieldset } from '@pipeville/ui';

export default function Example() {
  const [code, setCode] = useState('');
  return (
    <div className="pv-w-full pv-max-w-sm">
      <Fieldset legend="Authentication code" hint="From your authenticator app.">
        <DigitsInput value={code} onChange={setCode} />
      </Fieldset>
    </div>
  );
}
