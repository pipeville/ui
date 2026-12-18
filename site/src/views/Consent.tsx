import { useState } from 'react';
import { AuthCard, Button, CardHeader, Chip, Glyph, Grid, Panel, Row, Text, ICheck } from '@pipeville/ui';
import { AppBanner, AuthShell } from './_auth';

const SCOPES: [string, string][] = [
  ['openid', 'Confirm who you are'],
  ['profile', 'Your name'],
  ['email', 'Your email address'],
  ['groups', 'The groups you belong to'],
];

/** OIDC consent: what the app asks to see, with Allow / Cancel. */
export default function Consent() {
  const [busy, setBusy] = useState<'allow' | 'deny' | null>(null);
  return (
    <AuthShell>
      <AuthCard>
        <AppBanner name="Pipeville CMS" uri="https://cms.pipeville.io" />
        <CardHeader title="Allow Pipeville CMS?" subtitle={<>Pipeville CMS is asking to use your Pipeville ID as <b>maya@pipeville.io</b>. It will be able to see:</>} />
        <Panel className="pv-gap-10">
          {SCOPES.map(([s, text]) => (
            <Row key={s} gap={10}>
              <Glyph tone="ok"><ICheck size={14} /></Glyph>
              <Text grow>{text}</Text>
              <Chip>{s}</Chip>
            </Row>
          ))}
        </Panel>
        <Grid columns={2} gap={8}>
          <Button variant="secondary" busy={busy === 'deny'} disabled={!!busy} onClick={() => setBusy('deny')}>Cancel</Button>
          <Button busy={busy === 'allow'} disabled={!!busy} onClick={() => setBusy('allow')}>Allow</Button>
        </Grid>
      </AuthCard>
    </AuthShell>
  );
}
