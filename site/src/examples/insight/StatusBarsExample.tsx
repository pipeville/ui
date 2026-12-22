import { Card, CardBody, SectionHeader, Stack, StatusBars, Text, useToast, type StatusBarsItem } from '@pipeville/ui';

const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const DAYS: StatusBarsItem[] = Array.from({ length: 90 }, (_, i) => {
  const at = new Date(2026, 8, 24 + i);
  const down = { 31: 40, 32: 6, 70: 3 }[i];
  const base = { key: String(i), label: day.format(at) };
  if (i < 8) return { ...base, tone: 'off', note: 'No checks yet' };
  if (!down) return { ...base, tone: 'ok', value: '100%' };
  return { ...base, tone: down > 30 ? 'bad' : 'warn', value: `${(100 - down / 14.4).toFixed(1)}%`, note: `Down ${down} min` };
});
const RUNS: StatusBarsItem[] = ['ok', 'ok', 'bad', 'ok', 'ok', 'warn', 'ok', 'ok', 'accent'].map((tone, i) => ({
  key: String(404 + i), tone: tone as StatusBarsItem['tone'], label: `Run ${404 + i}`, value: { ok: 'Done', bad: 'Failed', warn: 'Late', accent: 'Running' }[tone],
}));

export default function Example() {
  const toast = useToast();
  return (
    <Card className="pv-w-full">
      <SectionHeader title="Uptime" actions={<Text tone="muted" size="sm">99.96%</Text>} />
      <CardBody>
        <Stack gap={24}>
          <StatusBars label="Daily uptime, last 90 days: 99.96%" items={DAYS} size="lg" ends={['90 days ago', 'Today']} />
          <StatusBars label="Last runs" items={RUNS} onSelect={(run) => toast(`Open run ${run}`)} />
        </Stack>
      </CardBody>
    </Card>
  );
}
