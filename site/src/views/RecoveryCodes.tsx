import { useState } from 'react';
import { Alert, AuthCard, Button, CardHeader, Checkbox, CopyButton, Grid, Meta, Stack, IDownload, IPrinter } from '@pipeville/ui';
import { fmtDate, fmtTime } from './_lib';

const CODES = ['k7m2q-9xw4p', 'h3t8v-2bn6c', 'p9d4r-7fz1k', 'w2x6j-5mq8t', 'c8n3b-4hv7r', 'z5f9k-1pd2w', 'r4q7m-8tc3x', 'v1b5n-6kj9h', 'j6w2p-3rz8f', 'm9c4t-7xh1q'];

/** One-time display of recovery codes after turning on two-step verification. */
export default function RecoveryCodes() {
  const [stored, setStored] = useState(false);
  const now = new Date();
  return (
    <div className="pv-auth pv-gap-20">
      <Stack className="pv-card-w-md">
        <Alert kind="ok" title="Two-step verification is on.">One last step.</Alert>
      </Stack>
      <AuthCard wide>
        <CardHeader title="Save your recovery codes"
          subtitle={<>If you lose your phone, each code gets you in once. <b>This is the only time you'll see them.</b></>} />
        <div className="codes" aria-label="Recovery codes">
          {CODES.map((c, i) => <span key={c} className="code"><i>{i + 1}</i>{c}</span>)}
        </div>
        <Grid columns={3} gap={8} keep>
          <Button variant="secondary" size="sm"><IDownload size={14} />.txt</Button>
          <CopyButton value={CODES.join('\n')} size="sm" />
          <Button variant="secondary" size="sm" onClick={() => window.print()}><IPrinter size={14} />Print</Button>
        </Grid>
        <Meta>generated {fmtDate(now)} {fmtTime(now)} · 10 of 10 unused</Meta>
        <div className="pv-border-t pv-pt-16">
          <Checkbox checked={stored} onChange={(e) => setStored(e.target.checked)}>I've stored these somewhere safe</Checkbox>
        </div>
        <Button block disabled={!stored}>Done</Button>
      </AuthCard>
    </div>
  );
}
