import { Button, ButtonLink, PageHeader, Stack, IPlus } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={32} className="pv-w-full">
      <PageHeader title="Users" description="People who can sign in. App access comes from their groups."
        actions={<ButtonLink size="sm" href="/docs/page-header"><IPlus size={14} />Invite user</ButtonLink>} />
      <PageHeader
        crumbs={[{ label: 'Users', href: '/docs/page-header' }, { label: 'Jonas Becker' }]}
        title="Jonas Becker"
        actions={<><Button variant="secondary" size="sm">Edit</Button><Button variant="secondary" size="sm" destructive>Disable user</Button></>}
      />
    </Stack>
  );
}
