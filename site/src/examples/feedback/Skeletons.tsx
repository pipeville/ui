import { Row, Skeleton, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Row gap={14} className="w-full max-w-sm">
      <Skeleton w={48} h={48} style={{ borderRadius: 999, flex: 'none' }} />
      <Stack gap={8} grow>
        <Skeleton w="70%" h={20} />
        <Skeleton w="45%" h={12} />
      </Stack>
    </Row>
  );
}
