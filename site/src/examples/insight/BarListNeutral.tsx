import { BarList, Card, SectionHeader } from '@pipeville/ui';

const sources = [
  { key: 'google', label: 'Google', value: 2310, color: 'var(--series-1)' },
  { key: 'direct', label: 'Direct', value: 1720, color: 'var(--series-2)' },
  { key: 'github', label: 'github.com', value: 640, color: 'var(--series-3)' },
  { key: 'other', label: 'Other', value: 210, color: 'var(--faint)' },
];

export default function Example() {
  return (
    <Card>
      <SectionHeader title="Sources" />
      <BarList label="Sources" tone="neutral" items={sources.map((s) => ({ ...s, value: s.value.toLocaleString(), share: s.value / sources[0]!.value }))} />
    </Card>
  );
}
