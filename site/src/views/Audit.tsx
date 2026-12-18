import { useState } from 'react';
import { Button, Empty, Meta, Select, Spacer, Table, TableCell, TableHead, TableRow, Text, Toolbar, IDownload, IList, IRefresh } from '@pipeville/ui';
import { AdminShell, PageHead } from './_admin';
import { AUDIT } from './_data';
import { fmtDate, fmtTime } from './_lib';

const COLUMNS = '150px minmax(120px, 170px) minmax(170px, 230px) minmax(0, 1fr) 120px';
const FILTERS = [
  { value: '', label: 'All events' }, { value: 'auth.', label: 'Sign-ins' }, { value: '2fa.', label: 'Two-step verification' },
  { value: 'user.', label: 'User changes' }, { value: 'group.', label: 'Groups' }, { value: 'client.', label: 'Apps' }, { value: 'oidc.', label: 'OIDC' },
];
const isBad = (a: string) => /failure|locked|denied/.test(a);
const isAdmin = (a: string) => /^(user|group|client|access|invite|keys)\./.test(a);
const evClass = (a: string) => (isBad(a) ? 'ev-bad' : isAdmin(a) ? 'ev-adm' : 'ev-ok');

/** Wide event table with filters; on phones the rows stack (see .audit-table in views.css). */
export default function Audit() {
  const [action, setAction] = useState('');
  const items = AUDIT.filter((e) => !action || e.action.startsWith(action));
  return (
    <AdminShell active="/admin/audit">
      <PageHead title="Audit log" description="Every sign-in and admin change, newest first."
        actions={<Button variant="secondary" size="sm"><IDownload size={14} />Export CSV</Button>} />
      <Toolbar>
        <Select label="Event" size="sm" value={action} onChange={setAction} options={FILTERS} />
        <Spacer />
        <Button variant="ghost"><IRefresh size={14} />Refresh</Button>
      </Toolbar>
      <Table label="Audit events" columns={COLUMNS} className="audit-table">
        <TableHead columns={['Time', 'Actor', 'Event', 'Detail', 'IP']} />
        {!items.length ? <Empty icon={<IList size={18} />} title="No events">Nothing matches these filters.</Empty> : items.map((e, i) => (
          <TableRow key={i} className="audit-row">
            <TableCell><Text mono size="xs" tone="muted">{fmtDate(e.at).replace(/ \d{4}$/, '')} {fmtTime(e.at, true)}</Text></TableCell>
            <TableCell className="pv-trunc">{e.actor ? e.actor.split('@')[0] : <Text tone="muted">system</Text>}</TableCell>
            <TableCell><span className={`ev ${evClass(e.action)}`}>{e.action}</span></TableCell>
            <TableCell><Text tone="secondary" className="pv-break-all">{e.detail}</Text></TableCell>
            <TableCell><Text mono size="xs" tone="muted" truncate block>{e.ip ?? '—'}</Text></TableCell>
          </TableRow>
        ))}
      </Table>
      <Meta>{items.length} events loaded · that’s everything</Meta>
    </AdminShell>
  );
}
