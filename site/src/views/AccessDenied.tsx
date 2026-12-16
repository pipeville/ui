import { AuthCard, Button, ButtonLink, CardHeader, Grid, IconTile, Meta, Panel, PanelRow, Text, IBan } from '@pipeville/ui';
import { AuthShell } from './_auth';

/** Signed in, but no group grants this app. */
export default function AccessDenied() {
  return (
    <AuthShell>
      <AuthCard>
        <IconTile shape="square" tone="bad"><IBan size={20} /></IconTile>
        <CardHeader title="You don't have access to Grafana"
          subtitle="You're signed in, but none of your groups are allowed to use this app. Ask an admin to add you to a group that can." />
        <Panel>
          <PanelRow label="App"><Text weight="medium">Grafana</Text></PanelRow>
          <PanelRow label="Signed in as"><Text truncate>priya@pipeville.io</Text></PanelRow>
        </Panel>
        <Grid columns={2} gap={8}>
          <Button variant="secondary">Back to Grafana</Button>
          <ButtonLink href="/account">My account</ButtonLink>
        </Grid>
        <Meta align="center">ref 8f2c41d09ab3 · access_denied</Meta>
      </AuthCard>
    </AuthShell>
  );
}
