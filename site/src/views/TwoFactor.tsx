import {
  AuthCard, Button, CardHeader, CodeInput, ContextPill, DigitsInput, Eyebrow, Field, Fieldset, Glyph, InlineError, OptionButton, Stack, Text,
  IChart, IChevronRight, IKey, IMail, IPhone,
} from '@pipeville/ui';
import { AuthShell, useTwoFactorChallenge, type TwoFactorMethod } from './_auth';

const COPY: Record<TwoFactorMethod, { title: string; intro: React.ReactNode; option: React.ReactNode; icon: React.ReactNode }> = {
  totp: {
    title: 'Two-step verification', intro: 'Enter the 6-digit code from your authenticator app.',
    option: 'Use your authenticator app', icon: <IPhone size={18} />,
  },
  email: {
    title: 'Two-step verification', intro: <>We emailed a 6-digit code to <b>ma•••@pipeville.io</b>. It expires in 10 minutes.</>,
    option: <>Email me a code <Text tone="muted">· ma•••@pipeville.io</Text></>, icon: <IMail size={18} />,
  },
  recovery: {
    title: 'Use a recovery code', intro: 'Enter one of the recovery codes you saved when you turned on two-step verification. Each works once.',
    option: 'Use a recovery code', icon: <IKey size={18} />,
  },
};

/** Second sign-in step. Any code other than 123456 is rejected, so the error state is easy to see. */
export default function TwoFactor() {
  const tf = useTwoFactorChallenge();
  return (
    <AuthShell>
      <AuthCard>
        <CardHeader above={<ContextPill><IChart size={12} />Continuing to Analytics</ContextPill>} title={COPY[tf.method].title} subtitle={COPY[tf.method].intro} />
        <form onSubmit={tf.submit}>
          {tf.method === 'recovery' ? (
            <Field label="Recovery code" control={(p) => (
              <CodeInput {...p} compact invalid={!!tf.error} placeholder="xxxxx-xxxxx" value={tf.code} onChange={(e) => tf.setCode(e.target.value)} />
            )} />
          ) : (
            <Fieldset legend={tf.method === 'email' ? 'Email code' : 'Authentication code'}>
              <DigitsInput key={tf.method} value={tf.code} onChange={tf.setCode} invalid={!!tf.error} autoFocus />
            </Fieldset>
          )}
          {tf.error && <InlineError>{tf.error}</InlineError>}
          {tf.method === 'email' && <Text as="p" size="sm" tone="muted">Didn’t get it? Resend in <Text mono>0:24</Text></Text>}
          <Button type="submit" block busy={tf.busy}>Verify</Button>
        </form>
        <Stack gap={8}>
          <Eyebrow>Other ways to verify</Eyebrow>
          {tf.others.map((m) => (
            <OptionButton key={m} onClick={() => tf.switchTo(m)}>
              <Glyph tone="muted">{COPY[m].icon}</Glyph>
              <Text grow>{COPY[m].option}</Text>
              <Glyph tone="faint"><IChevronRight size={14} /></Glyph>
            </OptionButton>
          ))}
        </Stack>
        <Text as="p" align="center"><Button variant="ghost">Cancel and return to Analytics</Button></Text>
      </AuthCard>
    </AuthShell>
  );
}
