import { useState } from 'react';
import {
  Alert, Avatar, Button, Card, CardRow, Chip, Column, Columns, ConfirmDialog, Dialog, Empty, KeyValue, PickItem, PickList, Row, RowTitle, SectionHeader,
  SettingRow, Spacer, Stack, Switch, Text, initials, useToast, IPlus,
} from '@pipeville/ui';
import { AdminShell, PageHead, UserStatus } from './_admin';
import { GROUPS, USERS, appById, appsOfUser, groupById } from './_data';
import { fmtAgo, fmtDate, plural } from './_lib';

/** One user, two columns: groups and sessions on the left, 2FA, details and a danger zone on the right. */
export default function UserDetail() {
  const toast = useToast();
  const u = USERS[3]; // Jonas: locked, email codes only
  const [groups, setGroups] = useState(u.groups);
  const [locked, setLocked] = useState(true);
  const [dlg, setDlg] = useState<null | 'reset' | 'disable' | 'addGroup' | 'admin' | 'delete'>(null);
  const close = () => setDlg(null);
  const apps = appsOfUser({ ...u, groups });
  /* eslint-disable react-hooks/purity -- demo data, relative to when the page renders */
  const sessions = [
    { id: 'a', agent: 'Chrome on Windows', ip: '178.43.9.201', last: new Date(Date.now() - 3 * 86_400_000), since: new Date(Date.now() - 9 * 86_400_000) },
  ];
  /* eslint-enable react-hooks/purity */

  return (
    <AdminShell active="/admin/users">
      <PageHead crumbs={[{ label: 'Users', href: '/admin/users' }, { label: u.name }]} title={u.name} />
      <Row gap={14} wrap>
        <Avatar size="lg" initials={initials(u.name)} />
        <Stack gap={4} align="start" className="pv-min-0">
          <UserStatus u={{ ...u, locked }} showAdmin={false} />
          <Text tone="muted" size="sm">{u.email}</Text>
        </Stack>
        <Spacer />
        <Row wrap>
          <Button variant="secondary" size="sm">Edit</Button>
          <Button variant="secondary" size="sm" onClick={() => setDlg('reset')}>Force password reset</Button>
          <Button variant="secondary" size="sm" destructive onClick={() => setDlg('disable')}>Disable user</Button>
        </Row>
      </Row>
      {locked && (
        <Alert kind="warn" action={<Button variant="secondary" size="xs" onClick={() => { setLocked(false); toast('User unlocked'); }}>Unlock now</Button>}>
          Locked after too many failed sign-ins until <b>Today 15:42</b>.
        </Alert>
      )}

      <Columns>
        <Column>
          <Card as="section" aria-labelledby="u-g">
            <SectionHeader title="Groups" count={groups.length} id="u-g" actions={<Button variant="secondary" size="xs" onClick={() => setDlg('addGroup')}><IPlus size={13} />Add to group</Button>} />
            {groups.length ? groups.map((gid) => {
              const g = groupById(gid);
              return (
                <CardRow key={g.id}>
                  <Chip href={`/admin/groups/${g.id}`}>{g.name}</Chip>
                  <Text tone="muted" size="sm" truncate grow>{g.apps.map((a) => appById(a).name).join(', ') || 'No apps'}</Text>
                  <Button variant="ghost" onClick={() => { setGroups((x) => x.filter((y) => y !== gid)); toast(`Removed from ${g.name}`); }}>Remove</Button>
                </CardRow>
              );
            }) : <Empty title="In no groups">Without a group this user can't sign in to any app.</Empty>}
            <CardRow foot>
              <Text tone="muted" size="sm">Can sign in to <Text tone="default" weight="medium">{plural(apps.length, 'app')}</Text>{apps.length ? `: ${apps.map((a) => a.name).join(', ')}` : ''}.</Text>
            </CardRow>
          </Card>

          <Card as="section" aria-labelledby="u-s">
            <SectionHeader title="Sessions" count={sessions.length} id="u-s" actions={<Button variant="secondary" size="xs">Sign out everywhere</Button>} />
            {sessions.map((s) => (
              <CardRow key={s.id}>
                <RowTitle title={s.agent} description={<><Text mono size="xs">{s.ip}</Text> · active {fmtAgo(s.last).toLowerCase()} · since {fmtDate(s.since)}</>} />
                <Button variant="secondary" size="xs">Revoke</Button>
              </CardRow>
            ))}
          </Card>
        </Column>

        <Column side>
          <Card as="section" aria-labelledby="u-2">
            <SectionHeader title="Two-step verification" id="u-2" actions={<Text size="xs" weight="medium" tone="ok">On</Text>} />
            <KeyValue label="Authenticator">Not set up</KeyValue>
            <KeyValue label="Email codes">Enabled</KeyValue>
            <CardRow>
              <Stack gap={8} grow>
                <Button variant="secondary" size="sm" block>Reset 2FA…</Button>
                <Text tone="muted" size="xs">For a lost device. They can set it up again after signing in.</Text>
              </Stack>
            </CardRow>
          </Card>
          <Card as="section" aria-labelledby="u-d">
            <SectionHeader title="Details" id="u-d" />
            <KeyValue label="User ID"><Text mono size="xs">{u.id.slice(0, 8)}…{u.id.slice(-4)}</Text></KeyValue>
            <KeyValue label="Created">{fmtDate(u.createdAt)}</KeyValue>
            <KeyValue label="Last sign-in">{fmtAgo(u.lastLoginAt)}</KeyValue>
            <KeyValue label="Password">changed 12 days ago</KeyValue>
            <KeyValue label="Email verified">Yes</KeyValue>
            <KeyValue label="Administrator" className="pv-items-center">
              <Switch label="Administrator" checked={false} onChange={() => setDlg('admin')} />
            </KeyValue>
          </Card>
          <Card as="section" danger aria-labelledby="u-dz">
            <SectionHeader title="Danger zone" id="u-dz" />
            <SettingRow danger title="Delete user" description="Removes the account and ends every session. Can't be undone."
              action={<Button variant="danger" size="sm" onClick={() => setDlg('delete')}>Delete</Button>} />
          </Card>
        </Column>
      </Columns>

      {dlg === 'reset' && <ConfirmDialog title={`Force a password reset for ${u.name}?`} confirmLabel="Reset password" onClose={close}
        description={<>Their current password stops working and every session is signed out. We email <b>{u.email}</b> a link to set a new one (valid 24 hours).</>}
        onConfirm={async () => { await new Promise((r) => setTimeout(r, 500)); toast('Reset link sent'); }} />}
      {dlg === 'disable' && <ConfirmDialog title={`Disable ${u.name}?`} danger confirmLabel="Disable user" onClose={close}
        description="They're signed out everywhere and can't sign in to Pipeville ID or any app until re-enabled."
        onConfirm={async () => { await new Promise((r) => setTimeout(r, 500)); toast('User disabled'); }} />}
      {dlg === 'admin' && <ConfirmDialog title={`Make ${u.name} an admin?`} confirmLabel="Make admin" danger onClose={close}
        description="Admins can manage every user, group, app and invite." onConfirm={() => toast('Admin granted')} />}
      {dlg === 'delete' && <ConfirmDialog title={`Delete ${u.name}?`} danger confirmLabel="Delete user" onClose={close}
        description="This permanently removes the account, its group memberships and its sessions. It can't be undone."
        onConfirm={() => toast('User deleted')} />}
      {dlg === 'addGroup' && (
        <Dialog title={`Add ${u.name} to a group`} onClose={close} footer={<Button variant="secondary" onClick={close}>Close</Button>}>
          <PickList>
            {GROUPS.map((g) => {
              const inIt = groups.includes(g.id);
              return (
                <PickItem key={g.id} disabled={inIt} onClick={() => { setGroups((x) => [...x, g.id]); toast(`Added to ${g.name}`); close(); }}>
                  <Chip>{g.name}</Chip>
                  <Text tone="muted" size="sm" truncate grow>{g.apps.map((a) => appById(a).name).join(', ') || 'No apps'}</Text>
                  {inIt && <Text tone="muted" size="sm">Member</Text>}
                </PickItem>
              );
            })}
          </PickList>
        </Dialog>
      )}
    </AdminShell>
  );
}
