import { useState, type FormEvent, type ReactNode } from 'react';
import { AppLogo, AuthCard, Brand, CardHeader, CenteredShell, IAlert, IconTile, Row, Stack, Text, useAction } from '@pipeville/ui';
import { hostOf } from './_lib';

/** Centered card layout shared by every Pipeville ID sign-in page. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <CenteredShell brand={<Brand tag="id" />} footer={<>id.pipeville.io · v0.1.0</>}>
      {children}
    </CenteredShell>
  );
}

export function ProblemCard({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <AuthCard>
      <IconTile shape="square"><IAlert size={20} /></IconTile>
      <CardHeader title={title} subtitle={children} />
      {action}
    </AuthCard>
  );
}

/** "Sign in to continue to Grafana grafana.pipeville.io" */
export function AppBanner({ name, uri }: { name: string; uri: string }) {
  return (
    <Row gap={12} className="app-banner">
      <AppLogo name={name} size="lg" />
      <Stack gap={2} className="pv-min-0">
        <Text size="sm" tone="muted">Sign in to continue to</Text>
        <span className="pv-v">{name}<span className="host">{hostOf(uri)}</span></span>
      </Stack>
    </Row>
  );
}

/** The footer line of every sign-in card. */
export const InviteOnly = () => <Text as="p" size="sm" tone="muted" align="center">Access is by invitation. Ask your admin for one.</Text>;

// ---------- Hooks: the sign-in calls. In Pipeville ID these post to /interaction/:uid/*; here they are faked. ----------

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Email + password form state and the sign-in call. A wrong password clears the field and flags it. */
export function usePasswordSignIn(initialEmail = '') {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const action = useAction(async () => {
    await wait(700);
    if (password !== 'porcelain') { setPassword(''); throw new Error('Incorrect email or password.'); }
  });
  const submit = (e: FormEvent) => { e.preventDefault(); void action.run(); };
  return { email, setEmail, password, setPassword, submit, busy: action.busy, failed: !!action.error };
}

export type TwoFactorMethod = 'totp' | 'email' | 'recovery';
const METHODS: TwoFactorMethod[] = ['totp', 'email', 'recovery'];

/**
 * The second sign-in step: the chosen method, the code typed so far, verifying it, and switching
 * method. Any code other than 123456 is rejected, so the error state is easy to see.
 */
export function useTwoFactorChallenge(initial: TwoFactorMethod = 'totp') {
  const [method, setMethod] = useState<TwoFactorMethod>(initial);
  const [code, setCodeState] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const verify = useAction(async () => {
    await wait(600);
    if (code !== '123456') { setCodeState(''); throw new Error("That code didn't work. 4 attempts left before you have to sign in again."); }
  });

  const setCode = (v: string) => { setCodeState(v); setProblem(null); verify.reset(); };
  const switchTo = (m: TwoFactorMethod) => { setMethod(m); setCode(''); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (method !== 'recovery' && code.length !== 6) { setProblem('Enter all 6 digits.'); return; }
    setProblem(null);
    void verify.run();
  };
  const error = problem ?? (verify.error instanceof Error ? verify.error.message : null);
  return { method, code, setCode, submit, busy: verify.busy, error, switchTo, others: METHODS.filter((m) => m !== method) };
}
