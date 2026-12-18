import { Alert, AuthCard, Brand, ButtonLink, CardHeader, CenteredShell, ICheck } from '@pipeville/ui';

export default function Example() {
  return (
    <CenteredShell
      brand={<Brand tag="id" />}
      top={<div className="pv-card-w-md"><Alert kind="info">This link was already used. You are signed in.</Alert></div>}
    >
      <AuthCard center>
        <span className="pv-round-icon pv-ok"><ICheck size={22} /></span>
        <CardHeader title="Password updated" subtitle="Your other sessions were signed out." />
        <ButtonLink href="/account" block>Go to my account</ButtonLink>
      </AuthCard>
    </CenteredShell>
  );
}
