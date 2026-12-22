import { Card, Loading, Stack, SectionHeader } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full">
      <Loading />
      <Card>
        <SectionHeader title="Recent runs" />
        <Loading label="Loading runs…" />
      </Card>
    </Stack>
  );
}
