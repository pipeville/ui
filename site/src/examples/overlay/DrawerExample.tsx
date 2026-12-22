import { useState } from 'react';
import { Button, ConfirmDialog, Drawer, Field, Stack, useToast } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState('Harbour Coffee');
  const [name, setName] = useState(saved);
  const [asking, setAsking] = useState(false);
  const toast = useToast();
  const close = () => { setAsking(false); setOpen(false); setName(saved); };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit customer</Button>
      {open && (
        <Drawer title="Customer" subtitle="Since March 2024" width={480} onClose={close}
          beforeClose={() => { if (name === saved) return true; setAsking(true); return false; }}
          footer={<Button onClick={() => { setSaved(name); setOpen(false); toast('Saved'); }}>Save</Button>}>
          <Stack>
            <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} hint="Change it, then press Escape." />
            <Field label="Email" type="email" defaultValue="hello@harbour.example" />
          </Stack>
          {asking && <ConfirmDialog title="Discard your changes?" confirmLabel="Discard" danger onConfirm={close} onClose={() => setAsking(false)}>The new name isn’t saved.</ConfirmDialog>}
        </Drawer>
      )}
    </>
  );
}
