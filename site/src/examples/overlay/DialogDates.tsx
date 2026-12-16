import { useState } from 'react';
import { Button, DatePicker, Dialog, Stack } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState<string | null>('2026-12-01');
  const [end, setEnd] = useState<string | null>(null);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Edit dates</Button>
      {open && (
        <Dialog title="Project dates" onClose={() => setOpen(false)}
          footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
          <Stack gap={14}>
            <DatePicker label="Start" value={start} onChange={setStart} clearable />
            <DatePicker label="Deadline" value={end} onChange={setEnd} min={start ?? undefined} clearable presets />
          </Stack>
        </Dialog>
      )}
    </>
  );
}
