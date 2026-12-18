import { AuthCard, CardHeader, IChart } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <AuthCard>
        <CardHeader title="Check your email" subtitle={<>We sent a reset link to <b>maya@pipeville.io</b>.</>} />
      </AuthCard>
      <AuthCard>
        <CardHeader
          above={<span className="pv-context-pill"><IChart size={12} />Continuing to Analytics</span>}
          title="Two-step verification"
          subtitle="Enter the 6-digit code from your authenticator app." />
      </AuthCard>
    </>
  );
}
