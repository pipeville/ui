import { Row, Stack, Text } from '@pipeville/ui';
import { PieChart } from '@pipeville/ui/charts';

const gb = (b: number) => `${(b / 1e9).toFixed(1)} GB`;
const data = [
  { key: 'telemetry', label: 'Telemetry', value: 4.2e9 },
  { key: 'logs', label: 'Logs', value: 2.6e9 },
  { key: 'events', label: 'Events', value: 1.1e9 },
  { key: 'other', label: 'Other', value: 0.4e9 },
];

export default function Example() {
  return (
    <Row gap={32} wrap align="center">
      <PieChart
        label="Storage by kind"
        data={data}
        format={gb}
        center={<Stack gap={0}><Text weight="semibold" size="md" tone="default">{gb(8.3e9)}</Text><Text size="xs" tone="faint">in all</Text></Stack>}
      />
      <PieChart label="Devices" data={[{ key: 'd', label: 'Desktop', value: 62 }, { key: 'm', label: 'Mobile', value: 35 }, { key: 't', label: 'Tablet', value: 3 }]} hole={0} size={120} format={(v) => `${v}`} />
    </Row>
  );
}
