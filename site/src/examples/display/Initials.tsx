import { useState } from 'react';
import { Avatar, Field, Grid, Row, Text, initials } from '@pipeville/ui';

export default function Example() {
  const [name, setName] = useState('Hana Kobayashi');
  const [email, setEmail] = useState('ana.sousa@contractor.dev');
  return (
    <Grid columns="repeat(auto-fit, minmax(220px, 1fr))" gap={16} align="end" className="pv-w-full">
      <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <Field label="Email (used when the name is empty)" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Row gap={10}>
        <Avatar initials={initials(name, email)} dark />
        <Text mono>initials(name, email) → "{initials(name, email)}"</Text>
      </Row>
    </Grid>
  );
}
