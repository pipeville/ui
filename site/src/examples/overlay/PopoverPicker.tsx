import { useState } from 'react';
import { Button, Popover, PopoverAnchor, PopoverItem, PopoverSeparator, usePopover } from '@pipeville/ui';

const RANGES = ['Today', 'Last 7 days', 'Last 30 days', 'Last 12 months'];

export default function Example() {
  const { open, setOpen, anchor } = usePopover();
  const [range, setRange] = useState('Last 30 days');
  return (
    <div className="popover-demo">
      <PopoverAnchor anchor={anchor}>
        <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{range} ▾</Button>
        <Popover open={open} label="Date range">
          {RANGES.map((r) => (
            <PopoverItem key={r} active={r === range} onClick={() => { setRange(r); setOpen(false); }}>{r}</PopoverItem>
          ))}
          <PopoverSeparator />
          <PopoverItem onClick={() => setOpen(false)}>Custom range…</PopoverItem>
        </Popover>
      </PopoverAnchor>
    </div>
  );
}
