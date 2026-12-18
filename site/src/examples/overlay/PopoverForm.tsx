import { useState } from 'react';
import { Button, Field, Popover, PopoverAnchor, Row, Text, usePopover } from '@pipeville/ui';

export default function Example() {
  const { open, setOpen, anchor } = usePopover();
  const [name, setName] = useState('');
  return (
    <Row justify="end" className="popover-demo">
      <PopoverAnchor anchor={anchor}>
        <Button size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Save report</Button>
        <Popover open={open} align="end" label="Save report" onSubmit={(e) => { e.preventDefault(); setOpen(false); }}>
          <Field label="Report name" inputClass="pv-sm" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          <Text tone="faint" size="xs">Saves as a new report.</Text>
          <Row>
            <Button type="submit" size="sm" disabled={!name.trim()}>Save</Button>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          </Row>
        </Popover>
      </PopoverAnchor>
    </Row>
  );
}
