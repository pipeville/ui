import {
  ButtonLink, ChipList, Chip, Empty, IconButton, Identity, Meta, Pill, SearchInput, SegmentedControl, Table, TableCell, TableHead, TableRow, Text, Toolbar,
  IChevronRight, IPlus, IUsers,
} from '@pipeville/ui';
import { AdminShell, PageHead, tfaLabel, UserStatus, useUserList } from './_admin';
import { GROUPS, INVITES, ME, USERS, groupById } from './_data';
import { fmtAgo, fmtUntil } from './_lib';

const COLUMNS = 'minmax(220px, 2.3fr) minmax(140px, 1.7fr) 1.1fr 1fr 1.3fr 32px';

/** Admin user list: segmented filter, search, a grid table with pills and chips, pending invites inline. */
export default function Users() {
  const list = useUserList();
  return (
    <AdminShell active="/admin/users">
      <PageHead title="Users" description="People who can sign in. App access comes from their groups."
        actions={<ButtonLink size="sm" href="/admin/invites"><IPlus size={14} />Invite user</ButtonLink>} />
      <Toolbar>
        <SegmentedControl label="Filter users" value={list.tab} onChange={list.setTab} options={list.tabs} />
        <SearchInput label="Filter users" placeholder="Filter by name, email, group" value={list.query} onChange={list.setQuery} />
      </Toolbar>

      <Table label="Users" columns={COLUMNS} minWidth={860}>
        <TableHead columns={['User', 'Groups', '2FA', 'Last sign-in', 'Status', '']} />
        {list.users.map((u) => {
          const tfa = tfaLabel(u);
          return (
            <TableRow key={u.id} dim={u.disabled}>
              <TableCell truncate>
                <Identity name={u.name} email={u.email} detail={u.email} suffix={u.id === ME.id && '· you'} href={`/admin/users/${u.id}`} />
              </TableCell>
              <TableCell><ChipList empty="—">{u.groups.map((g) => <Chip key={g}>{groupById(g).name}</Chip>)}</ChipList></TableCell>
              <TableCell>{tfa === 'Off' && !u.disabled ? <Text tone="warn" weight="medium">{tfa}</Text> : tfa}</TableCell>
              <TableCell><Text tone="muted">{fmtAgo(u.lastLoginAt, 'Never')}</Text></TableCell>
              <TableCell><UserStatus u={u} /></TableCell>
              <TableCell>
                <IconButton label={`Open ${u.name}`} href={`/admin/users/${u.id}`}><IChevronRight size={14} /></IconButton>
              </TableCell>
            </TableRow>
          );
        })}
        {list.invites.map((i) => (
          <TableRow key={i.id}>
            <TableCell truncate><Identity name={i.name} email={i.email} detail={i.email} avatar="dashed" /></TableCell>
            <TableCell><ChipList>{i.groups.map((g) => <Chip key={g}>{groupById(g).name}</Chip>)}</ChipList></TableCell>
            <TableCell><Text tone="muted">—</Text></TableCell>
            <TableCell><Text tone="muted">—</Text></TableCell>
            <TableCell><Pill tone="warn">Invited · {fmtUntil(i.expiresAt).replace('in ', '')} left</Pill></TableCell>
            <TableCell />
          </TableRow>
        ))}
        {list.showEmpty && (
          <Empty icon={<IUsers size={18} />} title={list.searching ? 'No matches' : 'No users here'}>
            {list.searching ? <>Nothing matches <Text mono>{list.query}</Text>.</> : list.tab === 'nofa' ? 'Everyone has two-step verification on.' : null}
          </Empty>
        )}
      </Table>
      <Meta>{USERS.length} users · {GROUPS.length} groups · {INVITES.length} pending invites</Meta>
    </AdminShell>
  );
}
