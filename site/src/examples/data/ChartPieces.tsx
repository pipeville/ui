import { Card, ChartEmpty, ChartLegend, ChartTooltip, Row, Sparkline, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full">
      <ChartLegend items={[{ label: 'Visitors', color: 'var(--chart-1)' }, { label: 'Previous period', color: 'var(--chart-2)' }, { label: 'Errors', color: 'var(--chart-bad)' }]} />
      <Row gap={24} wrap align="start">
        <ChartTooltip
          title="Tue 8 Dec, 14:00"
          rows={[{ label: 'Visitors', value: '1,204', color: 'var(--chart-1)' }, { label: 'Previous', value: '1,087', color: 'var(--chart-2)' }]}
          note="+10.8%"
        />
        <ChartTooltip title="14:32:05" rows={[{ label: 'Response', value: '— ms', color: 'var(--chart-bad)' }]} error="connection refused" />
        <Text size="sm" tone="muted">
          <Row as="span"><Sparkline values={[4, 6, 5, 9, 7, 11, 10, 14]} label="Visitors, last 8 days" /> last 8 days</Row>
        </Text>
      </Row>
      <Card className="chart-demo-empty"><ChartEmpty /></Card>
    </Stack>
  );
}
