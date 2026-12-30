import { useState } from 'react';
import { Button, Row, Text, confirmDialog, promptDialog, useToast } from '@pipeville/ui';

const wait = () => new Promise<void>((done) => setTimeout(done, 600)); // the request

export default function Example() {
  const [name, setName] = useState('Autumn menu');
  const toast = useToast();
  const rename = async () => {
    const next = await promptDialog({ title: 'Rename the page', label: 'Name', defaultValue: name, submitLabel: 'Rename', validate: (v) => (v.length > 40 ? 'At most 40 characters' : null) });
    if (next !== null) setName(next);
  };
  const remove = async () => {
    if (await confirmDialog({ title: `Delete ${name}?`, description: 'Links to it stop working.', confirmLabel: 'Delete page', danger: true, onConfirm: wait })) toast('Page deleted');
  };
  return (
    <Row gap={12} wrap>
      <Text weight="medium">{name}</Text>
      <Button variant="secondary" onClick={rename}>Rename</Button>
      <Button variant="ghost" destructive onClick={remove}>Delete</Button>
    </Row>
  );
}
