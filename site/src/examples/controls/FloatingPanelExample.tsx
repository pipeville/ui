import { useState } from 'react';
import { Button, FloatingPanel, SliderRow, Stack } from '@pipeville/ui';

// A small window without a backdrop: the page stays usable behind it. Drag it by its title, Esc closes it.
export default function Example() {
  const [open, setOpen] = useState(false);
  const [blur, setBlur] = useState(4);
  const [glow, setGlow] = useState(0.3);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen((o) => !o)}>{open ? 'Hide' : 'Show'} adjustments</Button>
      {open && (
        <FloatingPanel title="Adjust" onClose={() => setOpen(false)} width={320}>
          <Stack gap={4}>
            <SliderRow label="Blur" value={blur} onChange={setBlur} min={0} max={24} step={1} unit="px" def={4} />
            <SliderRow label="Glow" value={glow} onChange={setGlow} min={0} max={1} pct def={0.3} />
          </Stack>
        </FloatingPanel>
      )}
    </>
  );
}
