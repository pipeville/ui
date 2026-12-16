import { Card, SectionHeader, SkeletonRows } from '@pipeville/ui';

export default function Example() {
  return (
    <Card className="w-full max-w-md">
      <SectionHeader title="Members" count="·" />
      <SkeletonRows rows={3} />
    </Card>
  );
}
