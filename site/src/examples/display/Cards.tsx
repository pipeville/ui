import { Button, Card, CardRow, Chip, SectionHeader, Text, IPlus } from '@pipeville/ui';

export default function Example() {
  return (
    <Card as="section" className="pv-w-full pv-max-w-lg" aria-labelledby="ex-groups">
      <SectionHeader title="Groups" count={2} id="ex-groups" actions={<Button variant="secondary" size="xs"><IPlus size={13} />Add to group</Button>} />
      <CardRow>
        <Chip>admins</Chip>
        <Text tone="muted" size="sm" truncate grow>Dashboard, Grafana, Pipeville CMS</Text>
        <Button variant="ghost">Remove</Button>
      </CardRow>
      <CardRow>
        <Chip>ops</Chip>
        <Text tone="muted" size="sm" truncate grow>Dashboard, Grafana</Text>
        <Button variant="ghost">Remove</Button>
      </CardRow>
      <CardRow foot><Text tone="muted" size="sm">Can sign in to <Text tone="default" weight="medium">3 apps</Text>.</Text></CardRow>
    </Card>
  );
}
