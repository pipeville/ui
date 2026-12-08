import { useState } from 'react';
import { Button, ConfirmDialog, Dialog, Empty, SectionHeader, Switch, UILink, initials, useToast, IPlus } from '@pipeville/ui';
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
      <PageHead crumbs={<><UILink href="/admin/users">Users</UILink><span aria-hidden="true">/</span><span>{u.name}</span></>} title={u.name} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginTop: -8 }}>
        <span className="av lg">{initials(u.name)}</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><UserStatus u={{ ...u, locked }} showAdmin={false} /></span>
          <span className="mut">{u.email}</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="secondary" size="sm">Edit</Button>
          <Button variant="secondary" size="sm" onClick={() => setDlg('reset')}>Force password reset</Button>
          <Button variant="secondary" size="sm" className="danger" onClick={() => setDlg('disable')}>Disable user</Button>
        </div>
      </div>
      {locked && (
        <div className="alert alert-warn" role="status" style={{ alignItems: 'center' }}>
          <span className="grow">Locked after too many failed sign-ins until <b>Today 15:42</b>.</span>
          <Button variant="secondary" size="xs" onClick={() => { setLocked(false); toast('User unlocked'); }}>Unlock now</Button>
        </div>
      )}

      <div className="cols">
        <div className="col-main">
          <section className="card" aria-labelledby="u-g">
            <SectionHeader title="Groups" count={groups.length} id="u-g" actions={<Button variant="secondary" size="xs" onClick={() => setDlg('addGroup')}><IPlus size={13} />Add to group</Button>} />
            {groups.length ? groups.map((gid) => {
              const g = groupById(gid);
              return (
                <div key={g.id} className="row">
                  <UILink href={`/admin/groups/${g.id}`} className="chip">{g.name}</UILink>
                  <span className="mut grow trunc">{g.apps.map((a) => appById(a).name).join(', ') || 'No apps'}</span>
                  <Button variant="ghost" onClick={() => { setGroups((x) => x.filter((y) => y !== gid)); toast(`Removed from ${g.name}`); }}>Remove</Button>
                </div>
              );
            }) : <Empty title="In no groups">Without a group this user can't sign in to any app.</Empty>}
            <div className="row foot"><span className="mut">Can sign in to <b style={{ color: 'var(--text)', fontWeight: 500 }}>{plural(apps.length, 'app')}</b>{apps.length ? `: ${apps.map((a) => a.name).join(', ')}` : ''}.</span></div>
          </section>

          <section className="card" aria-labelledby="u-s">
            <SectionHeader title="Sessions" count={sessions.length} id="u-s" actions={<Button variant="secondary" size="xs">Sign out everywhere</Button>} />
            {sessions.map((s) => (
              <div key={s.id} className="row">
                <div className="grow">
                  <div style={{ fontWeight: 500 }}>{s.agent}</div>
                  <div className="mut"><span className="mono" style={{ fontSize: 12 }}>{s.ip}</span> · active {fmtAgo(s.last).toLowerCase()} · since {fmtDate(s.since)}</div>
                </div>
                <Button variant="secondary" size="xs">Revoke</Button>
              </div>
            ))}
          </section>
        </div>

        <div className="col-side">
          <section className="card" aria-labelledby="u-2">
            <SectionHeader title="Two-step verification" id="u-2" actions={<span style={{ fontSize: 12, fontWeight: 500, color: 'var(--ok)' }}>On</span>} />
            <div className="kv"><span className="mut">Authenticator</span><span>Not set up</span></div>
            <div className="kv"><span className="mut">Email codes</span><span>Enabled</span></div>
            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--divider)' }}>
              <Button variant="secondary" size="sm" block>Reset 2FA…</Button>
              <p className="mut" style={{ margin: '8px 0 0', fontSize: 12 }}>For a lost device. They can set it up again after signing in.</p>
            </div>
          </section>
          <section className="card" aria-labelledby="u-d">
            <SectionHeader title="Details" id="u-d" />
            <div className="kv"><span className="mut">User ID</span><span className="mono" style={{ fontSize: 12 }}>{u.id.slice(0, 8)}…{u.id.slice(-4)}</span></div>
            <div className="kv"><span className="mut">Created</span><span>{fmtDate(u.createdAt)}</span></div>
            <div className="kv"><span className="mut">Last sign-in</span><span>{fmtAgo(u.lastLoginAt)}</span></div>
            <div className="kv"><span className="mut">Password</span><span>changed 12 days ago</span></div>
            <div className="kv"><span className="mut">Email verified</span><span>Yes</span></div>
            <div className="kv" style={{ alignItems: 'center' }}>
              <span className="mut">Administrator</span>
              <Switch label="Administrator" checked={false} onChange={() => setDlg('admin')} />
            </div>
          </section>
          <section className="card danger-card" aria-labelledby="u-dz">
            <SectionHeader title="Danger zone" id="u-dz" />
            <div className="danger-row">
              <div className="grow" style={{ fontSize: 13 }}><div style={{ fontWeight: 500 }}>Delete user</div><div className="mut" style={{ fontSize: 12 }}>Removes the account and ends every session. Can't be undone.</div></div>
              <Button variant="danger" size="sm" onClick={() => setDlg('delete')}>Delete</Button>
            </div>
          </section>
        </div>
      </div>

      {dlg === 'reset' && <ConfirmDialog title={`Force a password reset for ${u.name}?`} confirmLabel="Reset password" onClose={close}
        description={<>Their current password stops working and every session is signed out. We email <b style={{ color: 'var(--text)' }}>{u.email}</b> a link to set a new one (valid 24 hours).</>}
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
          <div className="pick">
            {GROUPS.map((g) => {
              const inIt = groups.includes(g.id);
              return (
                <button key={g.id} type="button" disabled={inIt} onClick={() => { setGroups((x) => [...x, g.id]); toast(`Added to ${g.name}`); close(); }}>
                  <span className="chip">{g.name}</span>
                  <span className="mut grow trunc">{g.apps.map((a) => appById(a).name).join(', ') || 'No apps'}</span>
                  {inIt && <span className="mut">Member</span>}
                </button>
              );
            })}
          </div>
        </Dialog>
      )}
    </AdminShell>
  );
}
