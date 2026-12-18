import { useState } from 'react';
import {
  Button, Card, CardBody, CardRow, ChipList, Chip, ConfirmDialog, Field, Grid, IconTile, PageTitle, Pill, Row, RowTitle, SectionHeader, Switch, Text, useToast,
  IKey, IMail, IPhone,
} from '@pipeville/ui';
import { AccountShell } from './_account';
import { ME, SESSIONS, appsOfUser, groupById } from './_data';
import { fmtAgo, fmtDate, hostOf } from './_lib';

/** The signed-in user's account page: profile, password, two-step verification and sessions. */
export default function Account() {
  const toast = useToast();
  const [name, setName] = useState(ME.name);
  const [emailCodes, setEmailCodes] = useState(ME.emailCodes);
  const [dlg, setDlg] = useState<null | 'email' | 'regen'>(null);
  const [sessions, setSessions] = useState(SESSIONS);
  const apps = appsOfUser(ME);
  const dirty = name.trim() !== ME.name && name.trim().length > 0;

  return (
    <AccountShell>
      <PageTitle title="Account" subtitle={`Your sign-in for ${apps.slice(0, 3).map((a) => a.name).join(', ')} and ${apps.length - 3} more.`} />

      <Card as="section" lg aria-labelledby="a-prof">
        <SectionHeader title="Profile" id="a-prof" lg actions={<Button size="sm" disabled={!dirty} onClick={() => toast('Profile saved')}>Save</Button>} />
        <CardBody>
          <form onSubmit={(e) => e.preventDefault()}>
            <Grid columns={2} gap={16}>
              <Field label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} inputClass="pv-md" />
              <Field label="Email" value={ME.email} readOnly inputClass="pv-md" hint="Ask an admin to change your email." />
            </Grid>
          </form>
        </CardBody>
        <CardRow lg justify="between" wrap>
          <Text tone="muted" size="sm">Groups</Text>
          <ChipList>{ME.groups.map((g) => <Chip key={g}>{groupById(g).name}</Chip>)}</ChipList>
        </CardRow>
        <CardRow lg justify="between" align="start" wrap>
          <Text tone="muted" size="sm">Apps</Text>
          <Row wrap justify="end" gap={12}>
            {apps.map((a) => (
              <Text key={a.clientId} size="sm"><a href={a.uri} target="_blank" rel="noreferrer">{a.name} <Text mono size="xs" tone="faint">{hostOf(a.uri)}</Text></a></Text>
            ))}
          </Row>
        </CardRow>
      </Card>

      <Card as="section" lg aria-labelledby="a-pw">
        <SectionHeader title="Password" id="a-pw" lg actions={<Text tone="muted" size="sm">Changed 23 days ago</Text>} />
        <form onSubmit={(e) => { e.preventDefault(); toast('Password changed. Other sessions were signed out.'); }}>
          <CardBody>
            <Grid columns={3} gap={12} align="end">
              <Field label="Current" type="password" autoComplete="current-password" inputClass="pv-md" />
              <Field label="New" type="password" autoComplete="new-password" inputClass="pv-md" />
              <Field label="Confirm" type="password" autoComplete="new-password" inputClass="pv-md" />
            </Grid>
          </CardBody>
          <CardRow lg justify="between">
            <Text tone="muted" size="sm">Changing it signs out your other sessions.</Text>
            <Button type="submit" variant="secondary" size="sm">Change password</Button>
          </CardRow>
        </form>
      </Card>

      <Card as="section" lg aria-labelledby="a-2fa">
        <SectionHeader title="Two-step verification" id="a-2fa" lg actions={<Pill tone="ok" dot>On</Pill>} />
        <CardRow lg>
          <IconTile shape="row"><IPhone size={16} /></IconTile>
          <RowTitle title="Authenticator app" description="Codes from 1Password, Bitwarden, Aegis or similar" />
          <Button variant="secondary" size="sm">Remove</Button>
        </CardRow>
        <CardRow lg>
          <IconTile shape="row"><IMail size={16} /></IconTile>
          <RowTitle title="Email codes" description="Fallback when your phone isn't handy" />
          <Switch label="Email codes" checked={emailCodes} onChange={(v) => (v ? setEmailCodes(true) : setDlg('email'))} />
        </CardRow>
        <CardRow lg>
          <IconTile shape="row"><IKey size={16} /></IconTile>
          <RowTitle title="Recovery codes" description={<><Text mono size="xs" tone="warn">2 of 10</Text> unused</>} />
          <Button variant="secondary" size="sm" onClick={() => setDlg('regen')}>Regenerate</Button>
        </CardRow>
        <CardRow lg foot justify="end">
          <Button variant="ghost" destructive>Turn off two-step verification</Button>
        </CardRow>
      </Card>

      <Card as="section" lg aria-labelledby="a-ses">
        <SectionHeader title="Active sessions" id="a-ses" lg
          actions={<Button variant="secondary" size="sm" disabled={sessions.length < 2} onClick={() => { setSessions((s) => s.filter((x) => x.current)); toast('Signed out 2 other sessions'); }}>Sign out all others</Button>} />
        {sessions.map((x) => (
          <CardRow key={x.id} lg>
            <RowTitle
              title={<Row gap={8} align="baseline">{x.agent}{x.current && <Text size="xs" tone="accent">This device</Text>}</Row>}
              description={<>
                <Text mono size="xs">{x.ip}</Text> · {x.current ? 'active now' : `active ${fmtAgo(x.lastSeenAt).toLowerCase()}`} · signed in {fmtDate(x.createdAt)}
                {x.mfa && <> · <Text mono size="xs">2fa</Text></>}
              </>}
            />
            {!x.current && <Button variant="secondary" size="sm" onClick={() => { setSessions((s) => s.filter((y) => y.id !== x.id)); toast('Session signed out'); }}>Sign out</Button>}
          </CardRow>
        ))}
      </Card>

      {dlg === 'email' && (
        <ConfirmDialog title="Turn off email codes?" danger confirmLabel="Turn off" password onClose={() => setDlg(null)}
          description="You will verify with your authenticator app only."
          onConfirm={async () => { await new Promise((r) => setTimeout(r, 500)); setEmailCodes(false); toast('Email codes turned off'); }} />
      )}
      {dlg === 'regen' && (
        <ConfirmDialog title="Generate new recovery codes?" confirmLabel="Generate" password onClose={() => setDlg(null)}
          description="Your current codes stop working right away."
          onConfirm={async (pw) => { await new Promise((r) => setTimeout(r, 500)); if (pw !== 'porcelain') throw new Error('Wrong password. (Hint: porcelain)'); toast('New codes generated'); }} />
      )}
    </AccountShell>
  );
}

