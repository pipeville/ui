import { useState } from 'react';
import { DigitsInput, InlineError, Stack, Text } from '@pipeville/ui';

export default function Example() {
  const [code, setCode] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const check = (v: string) => setErr(v === '123456' ? null : 'That code didn’t work. Try 123456.');
  return (
    <Stack gap={10}>
      <DigitsInput value={code} onChange={(v) => { setCode(v); setErr(null); }} onComplete={check} invalid={!!err} />
      {err && <InlineError>{err}</InlineError>}
      {code === '123456' && <Text tone="ok" size="sm">Verified.</Text>}
    </Stack>
  );
}
