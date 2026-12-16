import { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Sign out everywhere</Button>
      {open && (
        <ConfirmDialog
          title="Sign Jonas out everywhere?"
          description="Ends their Pipeville ID sessions and revokes the tokens apps hold for them."
          confirmLabel="Sign out everywhere"
          onClose={() => setOpen(false)}
          onConfirm={async () => {
            await new Promise((r) => setTimeout(r, 800)); // the request
            toast('Signed out everywhere');
          }}
        />
      )}
    </>
  );
}
