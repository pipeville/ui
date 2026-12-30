import { useState } from 'react';
import { Button, Row, ShortcutSheet, Text, useHotkey } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  useHotkey('n', () => setCount((c) => c + 1), { label: 'New post', group: 'Posts' });
  useHotkey('s', () => setCount(0), { mod: true, label: 'Save', group: 'Posts' });
  return (
    <Row gap={12}>
      <Button variant="secondary" onClick={() => setOpen(true)}>Keyboard shortcuts</Button>
      <Text tone="muted">{count} unsaved posts</Text>
      <ShortcutSheet open={open} onOpenChange={setOpen} items={[{ key: 'ArrowDown', label: 'Next row', group: 'Lists' }, { key: 'ArrowUp', label: 'Previous row', group: 'Lists' }]} />
    </Row>
  );
}
