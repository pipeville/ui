import { Button, Card, CardRow, SectionHeader, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={0} className="pv-w-full pv-max-w-lg">
      <SectionHeader bare title="Recent invoices" count={2} actions={<Button variant="secondary" size="xs">See all</Button>} />
      <Card>
        <CardRow><Text grow>FV/2026/12/04</Text><Text tone="muted" numeric>12 300 zł</Text></CardRow>
        <CardRow><Text grow>FV/2026/12/01</Text><Text tone="muted" numeric>4 800 zł</Text></CardRow>
      </Card>
    </Stack>
  );
}
