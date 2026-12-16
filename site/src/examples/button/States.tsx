import { useState } from 'react';
import { Button } from '@pipeville/ui';

export default function Example() {
  const [busy, setBusy] = useState(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1500);
  };
  return (
    <>
      <Button busy={busy} onClick={run}>{busy ? 'Saving…' : 'Save'}</Button>
      <Button variant="secondary" busy>Sending</Button>
      <Button disabled>Disabled</Button>
      <Button variant="secondary" disabled>Disabled</Button>
    </>
  );
}
