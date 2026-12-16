import { Card, Loading, SectionHeader } from '@pipeville/ui';

export default function Example() {
  return (
    <div className="stack gap-16 w-full">
      <Loading />
      <Card>
        <SectionHeader title="Recent runs" />
        <Loading label="Loading runs…" />
      </Card>
    </div>
  );
}
