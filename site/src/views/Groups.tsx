import { useState } from 'react';
import {
  Button, Card, CardRow, Column, Columns, ConfirmDialog, Dialog, Empty, Field, Heading, Identity, Row, SectionHeader, Spacer, Text, TextLink, useToast, IPlus,
} from '@pipeville/ui';
import { AdminShell, PageHead } from './_admin';
import { GROUPS, appById, membersOf } from './_data';
import { plural } from './_lib';

/** Master-detail: group list on the left, members and allowed apps of the selected group on the right. */
export default function Groups() {
  const toast = useToast();
  const [sel, setSel] = useState(GROUPS[1].id);
  const [dlg, setDlg] = useState<null | 'new' | 'delete'>(null);
  const g = GROUPS.find((x) => x.id === sel)!;
  const members = membersOf(g.id);

  return (
    <AdminShell active="/admin/groups">
      <PageHead title="Groups" description="The only way to grant app access. Need one person in? Make a group of one."
        actions={<Button size="sm" onClick={() => setDlg('new')}><IPlus size={14} />New group</Button>} />
      <Columns>
        <Card className="group-list" role="list" aria-label="Groups">
          {GROUPS.map((x) => {
            const n = membersOf(x.id).length;
            return (
              <a key={x.id} role="listitem" className="g" href="#" aria-current={x.id === sel ? 'page' : undefined} onClick={(e) => { e.preventDefault(); setSel(x.id); }}>
                <Row justify="between">
                  <Text mono size="sm" weight="medium">{x.name}</Text>
                  <Text tone="muted" size="xs">{plural(n, 'member')}</Text>
                </Row>
                <Text tone="muted" size="xs" truncate>{x.apps.map((a) => appById(a).name).join(', ') || 'No apps'}{n === 1 ? ' · group of one' : ''}</Text>
              </a>
            );
          })}
        </Card>

        <Column>
          <Row gap={12} wrap>
            <Heading size="md" mono>{g.name}</Heading>
            <Text tone="muted" size="sm">{g.description || 'No description'} · <Text mono size="xs">{g.id}</Text></Text>
            <Spacer />
            <Button variant="secondary" size="sm">Edit</Button>
            <Button variant="secondary" size="sm" destructive onClick={() => setDlg('delete')}>Delete</Button>
          </Row>

          <Card as="section" aria-labelledby="g-m">
            <SectionHeader title="Members" count={members.length} id="g-m" as="h3" actions={<Button variant="secondary" size="xs"><IPlus size={13} />Add member</Button>} />
            {members.length ? members.map((m) => (
              <CardRow key={m.id}>
                <Identity size="sm" name={m.name} email={m.email} detail={m.email} href={`/admin/users/${m.id}`} grow />
                <Button variant="ghost" onClick={() => toast(`Removed ${m.name}`)}>Remove</Button>
              </CardRow>
            )) : <Empty title="No members">Add people to give them this group's apps.</Empty>}
          </Card>

          <Card as="section" aria-labelledby="g-a">
            <SectionHeader title="Allowed apps" count={g.apps.length} id="g-a" as="h3" actions={<Button variant="secondary" size="xs"><IPlus size={13} />Allow app</Button>} />
            {g.apps.map((id) => (
              <CardRow key={id}>
                <TextLink href={`/admin/apps/${id}`} weight="medium" grow>{appById(id).name}</TextLink>
                <Text mono size="xs" tone="muted" truncate grow>{id}</Text>
                <Button variant="ghost" onClick={() => toast(`${appById(id).name} revoked`)}>Revoke</Button>
              </CardRow>
            ))}
            <CardRow foot><Text tone="muted" size="sm">Revoking also stops members' refresh tokens for that app.</Text></CardRow>
          </Card>
        </Column>
      </Columns>

      {dlg === 'new' && (
        <Dialog title="New group" onClose={() => setDlg(null)}
          footer={<><Button variant="secondary" onClick={() => setDlg(null)}>Cancel</Button><Button onClick={() => { setDlg(null); toast('Group created'); }}>Save</Button></>}>
          <Field label="Name" inputClass="pv-mono" placeholder="ops" hint="Lowercase works best. Apps receive it in the groups claim." />
          <Field label="Description" placeholder="Infrastructure on-call" />
        </Dialog>
      )}
      {dlg === 'delete' && (
        <ConfirmDialog title={`Delete ${g.name}?`} danger confirmLabel="Delete group" onClose={() => setDlg(null)}
          description={`${plural(members.length, 'member')} lose access to ${g.apps.map((a) => appById(a).name).join(', ')} through this group. Can't be undone.`}
          onConfirm={() => toast('Group deleted')} />
      )}
    </AdminShell>
  );
}
