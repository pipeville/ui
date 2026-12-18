import { useState } from 'react';
import { CodeInput, Field, Stack } from '@pipeville/ui';

export default function Example() {
  const [totp, setTotp] = useState('');
  const [rc, setRc] = useState('');
  const shown = totp.length > 3 ? `${totp.slice(0, 3)} ${totp.slice(3)}` : totp;
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-sm">
      <Field label="Authenticator code" control={(p) => (
        <CodeInput {...p} inputMode="numeric" placeholder="000 000" value={shown} onChange={(e) => setTotp(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      )} />
      <Field label="Recovery code" control={(p) => (
        <CodeInput {...p} compact placeholder="xxxxx-xxxxx" value={rc} onChange={(e) => setRc(e.target.value)} invalid={rc.length > 11} />
      )} />
    </Stack>
  );
}
