import { useState } from 'react';
import { Button, Dialog } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Open dialog</Button>
      {open && (
        <Dialog title="Sign-in link sent" description="We emailed a link to maya@pipeville.io. It works for 24 hours."
          onClose={() => setOpen(false)}
          footer={<Button onClick={() => setOpen(false)}>Got it</Button>} />
      )}
    </>
  );
}
