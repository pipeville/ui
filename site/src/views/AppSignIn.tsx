import { useState } from 'react';
import { AuthCard, Button, CardHeader, Field, Identity, Panel, Stack, TextDivider } from '@pipeville/ui';
import { AppBanner, AuthShell, InviteOnly } from './_auth';
import { ME } from './_data';

/** The OIDC sign-in page an app redirects to: app banner, "continue as" for a known session, then the form. */
export default function AppSignIn() {
  const [busy, setBusy] = useState(false);
  return (
    <AuthShell>
      <AuthCard>
        <AppBanner name="Grafana" uri="https://grafana.pipeville.io" />
        <CardHeader title="Sign in" />
        <Stack>
          <Panel row>
            <Identity name={ME.name} detail={ME.email} avatar="dark" />
          </Panel>
          <Button block busy={busy} onClick={() => setBusy(true)}>Continue to Grafana as {ME.name.split(' ')[0]}</Button>
          <TextDivider>or use another account</TextDivider>
        </Stack>
        <form onSubmit={(e) => e.preventDefault()}>
          <Field label="Email" type="email" autoComplete="username" />
          <Field label="Password" type="password" autoComplete="current-password" aside={<Button variant="link">Forgot password?</Button>} />
          <Button type="submit" variant="secondary" block className="pv-mt-4">Continue to Grafana</Button>
        </form>
        <InviteOnly />
      </AuthCard>
    </AuthShell>
  );
}
