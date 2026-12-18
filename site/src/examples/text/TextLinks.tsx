import { Button, Card, CardRow, Text, TextLink } from '@pipeville/ui';

export default function Example() {
  return (
    <Card className="pv-w-full pv-max-w-md">
      {[['Grafana', 'grafana'], ['Pipeville Analytics', 'analytics']].map(([name, id]) => (
        <CardRow key={id}>
          <TextLink href="#" weight="medium" grow>{name}</TextLink>
          <Text mono size="xs" tone="muted" truncate grow>{id}</Text>
          <Button variant="ghost">Revoke</Button>
        </CardRow>
      ))}
    </Card>
  );
}
