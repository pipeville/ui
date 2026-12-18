import { Card, Column, Columns, KeyValue, SectionHeader, Text, CardRow } from '@pipeville/ui';

export default function Example() {
  return (
    <Columns className="pv-w-full">
      <Column>
        <Card as="section" aria-labelledby="ex-cols-main">
          <SectionHeader title="Sessions" count={2} id="ex-cols-main" />
          <CardRow><Text grow>Firefox on macOS</Text><Text tone="muted" size="sm">active now</Text></CardRow>
          <CardRow><Text grow>Safari on iPhone</Text><Text tone="muted" size="sm">3 h ago</Text></CardRow>
        </Card>
      </Column>
      <Column side>
        <Card as="section" aria-labelledby="ex-cols-side">
          <SectionHeader title="Details" id="ex-cols-side" />
          <KeyValue label="Created">13 Nov 2026</KeyValue>
          <KeyValue label="Last sign-in">3 days ago</KeyValue>
        </Card>
      </Column>
    </Columns>
  );
}
