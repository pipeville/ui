import { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Button variant="ghost" destructive onClick={() => setOpen(true)}>Turn off two-step verification</Button>
      {open && (
        <ConfirmDialog
          title="Turn off two-step verification?"
          description="Removes the authenticator app and email codes and deletes your recovery codes."
          confirmLabel="Turn off"
          danger
          password
          onClose={() => setOpen(false)}
          onConfirm={async (password) => {
            await new Promise((r) => setTimeout(r, 600));
            if (password !== 'porcelain') throw new Error('Wrong password. Try "porcelain".');
            toast('Two-step verification turned off');
          }}
        />
      )}
    </>
  );
}
