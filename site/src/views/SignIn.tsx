import { Alert, AuthCard, Button, CardHeader, Field } from '@pipeville/ui';
import { AuthShell, InviteOnly, usePasswordSignIn } from './_auth';

/** Direct sign-in for the account and admin pages. Try any password except "porcelain" to see the error state. */
export default function SignIn() {
  const s = usePasswordSignIn('maya@pipeville.io');
  return (
    <AuthShell>
      <AuthCard>
        <CardHeader title="Sign in" />
        {s.failed && <Alert title="Incorrect email or password.">Check both and try again.</Alert>}
        <form onSubmit={s.submit}>
          <Field label="Email" type="email" autoComplete="username" required spellCheck={false}
            value={s.email} onChange={(e) => s.setEmail(e.target.value)} />
          <Field label="Password" type="password" autoComplete="current-password" required autoFocus
            value={s.password} onChange={(e) => s.setPassword(e.target.value)} aria-invalid={s.failed || undefined}
            aside={<Button variant="link">Forgot password?</Button>} />
          <Button type="submit" block busy={s.busy} className="pv-mt-4">Sign in</Button>
        </form>
        <InviteOnly />
      </AuthCard>
    </AuthShell>
  );
}
