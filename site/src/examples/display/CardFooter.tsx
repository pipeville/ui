import { Button, Card, CardBody, CardFoot, CardRow, SectionHeader, Skeleton, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Card className="pv-w-full">
      <SectionHeader title="Countries" actions={<Text size="xs" tone="faint">Visitors</Text>} />
      <CardBody compact><Skeleton h={60} /></CardBody>
      <CardRow compact><Text size="xs" tone="faint">Property</Text><Button variant="secondary" size="xs">plan</Button></CardRow>
      <CardFoot><span>Newest 50 of 1,204 visitors</span><span>IP Geolocation by DB-IP</span></CardFoot>
    </Card>
  );
}
