import { useState } from 'react';
import { Field, Select, Stack, Textarea } from '@pipeville/ui';

const EVENTS = [{ value: '', label: 'All events' }, { value: 'auth.', label: 'Sign-ins' }, { value: '2fa.', label: 'Two-step verification' }];

export default function Example() {
  const [event, setEvent] = useState('');
  const [kind, setKind] = useState<'web' | 'spa'>('web');
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-sm">
      <Select label="Event" size="sm" value={event} onChange={setEvent} options={EVENTS} />
      <Field label="App type" control={(p) => (
        <Select {...p} value={kind} onChange={setKind} options={[{ value: 'web', label: 'Web app (server)' }, { value: 'spa', label: 'Single-page app' }]} />
      )} />
      <Field label="Redirect URIs" hint="One per line." control={(p) => (
        <Textarea {...p} mono defaultValue={'https://dash.pipeville.io/callback\nhttp://localhost:5173/callback'} />
      )} />
    </Stack>
  );
}
