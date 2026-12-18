import { Card, Chip, ChipList, CopyButton, KeyValue, Row, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Card className="pv-w-full">
      <KeyValue layout="grid" label="Client ID">
        <Row gap={4}>grafana<CopyButton value="grafana" iconOnly ariaLabel="Copy client ID" /></Row>
      </KeyValue>
      <KeyValue layout="grid" label="Redirect URIs">
        <div>https://grafana.pipeville.io/login/generic_oauth</div>
        <div>https://grafana.pipeville.io/login</div>
      </KeyValue>
      <KeyValue layout="grid" label="Scopes" plain>
        <ChipList>{['openid', 'profile', 'email', 'groups'].map((s) => <Chip key={s}>{s}</Chip>)}</ChipList>
      </KeyValue>
      <KeyValue layout="grid" label="Description" plain><Text size="sm">Dashboards for the ops team.</Text></KeyValue>
    </Card>
  );
}
