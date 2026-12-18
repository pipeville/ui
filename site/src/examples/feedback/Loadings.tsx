import { Card, Loading, SectionHeader } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="pv-stack pv-gap-16 pv-w-full">
      <Loading />
      <Card>
        <SectionHeader title="Recent runs" />
        <Loading label="Loading runs…" />
      </Card>
    </div>
  );
}
