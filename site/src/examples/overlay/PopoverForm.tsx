import { useState } from 'react';
import { Button, Popover, usePopover } from '@pipeville/ui';

export default function Example() {
  const { open, setOpen, anchor } = usePopover();
  const [name, setName] = useState('');
  return (
    <div className="popover-demo flex justify-end">
      <div ref={anchor} className="relative">
        <Button size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Save report</Button>
        <Popover open={open} align="end" label="Save report" onSubmit={(e) => { e.preventDefault(); setOpen(false); }}>
          <label className="flex col gap-4 text-xs muted">Report name
            <input className="in sm" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <span className="faint text-xs">Saves as a new report.</span>
          <div className="flex gap-8">
            <Button type="submit" size="sm" disabled={!name.trim()}>Save</Button>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </Popover>
      </div>
    </div>
  );
}
