import { useState } from 'react';
import { Card, KeyValue, Switch, Text } from '@pipeville/ui';

export default function Example() {
  const [email, setEmail] = useState(true);
  const [admin, setAdmin] = useState(false);
  return (
    <Card className="w-full max-w-sm">
      <KeyValue label={<>Email codes <Text tone="muted">({email ? 'on' : 'off'})</Text></>} className="items-center">
        <Switch label="Email codes" checked={email} onChange={setEmail} />
      </KeyValue>
      <KeyValue label="Administrator" className="items-center">
        <Switch label="Administrator" checked={admin} onChange={setAdmin} />
      </KeyValue>
      <KeyValue label="Disabled" className="items-center">
        <Switch label="Disabled example" checked disabled onChange={() => {}} />
      </KeyValue>
    </Card>
  );
}
