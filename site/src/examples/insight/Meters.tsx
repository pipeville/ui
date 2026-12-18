import { Card, CardBody, Grid, Meter, MeterStat, Pill, Row, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full">
      <Card>
        <CardBody>
          <Grid columns="repeat(auto-fill, minmax(200px, 1fr))" gap={24}>
            <MeterStat label="Worker requests" value="61.2k" limit="/ 100k today" bar={{ value: 61_200, max: 100_000 }} note="61% of the daily cap" />
            <MeterStat label="KV reads" badge={<Pill tone="warn">Near limit</Pill>} value="91.8k" limit="/ 100k today" bar={{ value: 91_800, max: 100_000 }} note="92% of the daily cap" />
            <MeterStat label="D1 rows written" badge={<Pill tone="bad">Cap reached</Pill>} value="100k" limit="/ 100k today" bar={{ value: 100_000, max: 100_000 }} note="Writes fail until 00:00 UTC" />
            <MeterStat label="R2 storage" value={<Text tone="faint">not read</Text>} bar={{ value: null, max: 10 }} note="This part failed in the last run." />
          </Grid>
        </CardBody>
      </Card>
      <Row gap={16} align="center">
        <Text size="sm" tone="muted">Disk</Text>
        <div className="pv-w-full"><Meter value={0.42} label="Disk used" /></div>
        <Text size="sm" numeric>42%</Text>
      </Row>
      <Row gap={16} align="center">
        <Text size="sm" tone="muted">In a table cell</Text>
        <div className="pv-w-full"><Meter value={0.73} size="sm" tone="warn" /></div>
      </Row>
    </Stack>
  );
}
