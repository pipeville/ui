import { useState } from 'react';
import { Button, Field, FormDialog, SwitchField, UIProvider } from '@pipeville/ui';

/** What the app's API throws when it refuses a form. */
class Refused extends Error {
  constructor(readonly fields: Record<string, string>) { super('Check the form'); }
}

function NewProject({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('shop');
  const [open, setOpen] = useState(true);
  const save = async () => {
    await new Promise((done) => setTimeout(done, 700));
    if (name === 'shop') throw new Refused({ name: 'There is a project with this name already.' });
  };
  return (
    <FormDialog title="New project" description="Save it as “shop” to see an error." submitLabel="Create project"
      note="You can change both later." initialFocus="name" onSubmit={save} onClose={onClose}>
      {({ fieldError }) => (
        <>
          <Field label="Name" name="name" required value={name} onChange={(e) => setName(e.target.value)} error={fieldError('name')} />
          <SwitchField label="Open to the whole team" checked={open} onChange={setOpen} />
        </>
      )}
    </FormDialog>
  );
}

export default function Example() {
  const [adding, setAdding] = useState(false);
  return (
    // Once for the app, where the provider already is.
    <UIProvider fieldErrors={(e) => (e instanceof Refused ? e.fields : null)}>
      <Button onClick={() => setAdding(true)}>New project</Button>
      {adding && <NewProject onClose={() => setAdding(false)} />}
    </UIProvider>
  );
}
