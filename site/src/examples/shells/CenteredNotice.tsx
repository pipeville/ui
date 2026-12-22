import { Alert, AuthCard, Brand, ButtonLink, CardHeader, CenteredShell, IconTile, ICheck } from '@pipeville/ui';

export default function Example() {
  return (
    <CenteredShell
      brand={<Brand tag="id" />}
      top={<div className="pv-card-w-md"><Alert kind="info">This link was already used. You are signed in.</Alert></div>}
    >
      <AuthCard center>
        <IconTile tone="ok"><ICheck size={22} /></IconTile>
        <CardHeader title="Password updated" subtitle="Your other sessions were signed out." />
        <ButtonLink href="/account" block>Go to my account</ButtonLink>
      </AuthCard>
    </CenteredShell>
  );
}
