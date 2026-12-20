import { useState } from 'react';
import { Button, Row, Stack, Text, useHotkey, ICheck, IRefresh, IX } from '@pipeville/ui';

// A review step: big buttons with the key that runs each one. The Button shows the key; useHotkey binds it.
export default function Example() {
  const [last, setLast] = useState('Nothing yet');
  const accept = () => setLast('Accepted');
  const reject = () => setLast('Rejected');
  const retry = () => setLast('Retrying');
  useHotkey('a', accept);
  useHotkey('r', reject);
  useHotkey('t', retry);
  return (
    <Stack gap={12}>
      <Row gap={12} wrap>
        <Button size="xl" variant="success" kbd="A" onClick={accept}><ICheck size={18} />Accept</Button>
        <Button size="xl" variant="secondary" kbd="R" onClick={reject}><IX size={18} />Reject</Button>
        <Button size="xl" variant="secondary" kbd="T" onClick={retry}><IRefresh size={18} />Retry</Button>
      </Row>
      <Text size="sm" tone="muted" aria-live="polite">{last}</Text>
    </Stack>
  );
}
