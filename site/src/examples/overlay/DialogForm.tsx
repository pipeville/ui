import { useState, type FormEvent } from 'react';
import { Button, Dialog, Field, useToast } from '@pipeville/ui';

export default function Example() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const toast = useToast();
  const save = (e?: FormEvent) => {
    e?.preventDefault();
    setOpen(false);
    toast(`Group ${name} created`);
    setName('');
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>New group</Button>
      {open && (
        <Dialog title="New group" wide onClose={() => setOpen(false)}
          footer={<>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={!name.trim()} onClick={() => save()}>Save</Button>
          </>}>
          <form onSubmit={save} className="pv-flex pv-col pv-gap-14">
            <Field label="Name" inputClass="pv-mono" placeholder="ops" value={name} onChange={(e) => setName(e.target.value)}
              hint="Lowercase works best. Apps receive it in the groups claim." />
            <Field label="Description" placeholder="Infrastructure on-call" />
            <button type="submit" hidden />
          </form>
        </Dialog>
      )}
    </>
  );
}
