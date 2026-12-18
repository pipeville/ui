import { Breadcrumbs, Card, SkeletonRows, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full">
      <Breadcrumbs items={[{ label: 'Apps', href: '#' }, { label: 'Grafana' }]} />
      <Card><SkeletonRows rows={3} /></Card>
    </Stack>
  );
}
