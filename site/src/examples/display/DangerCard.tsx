import { Button, Card, SectionHeader, SettingRow } from '@pipeville/ui';

export default function Example() {
  return (
    <Card as="section" danger className="pv-w-full pv-max-w-md">
      <SectionHeader title="Danger zone" />
      <SettingRow danger title="Delete user" description="Removes the account and ends every session. Can't be undone."
        action={<Button variant="danger" size="sm">Delete</Button>} />
    </Card>
  );
}
