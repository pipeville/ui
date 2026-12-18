import { Button, Pill, Row, Spacer, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-md">
      <Stack gap={4}>
        <Text weight="medium">Stack</Text>
        <Text tone="muted" size="sm">Children one under another, 12px apart unless `gap` says otherwise.</Text>
      </Stack>
      <Row>
        <Pill tone="ok" dot>Active</Pill>
        <Text tone="muted" size="sm">Row: side by side, vertically centered, 8px apart.</Text>
      </Row>
      <Row wrap>
        <Text weight="medium">Spacer</Text>
        <Spacer />
        <Button variant="secondary" size="sm">Edit</Button>
        <Button size="sm">Save</Button>
      </Row>
    </Stack>
  );
}
