import { Button, Card, Pill, SectionHeader, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-lg">
      <Card><SectionHeader title="Sessions" count={3} actions={<Button variant="secondary" size="xs">Sign out everywhere</Button>} /></Card>
      <Card><SectionHeader title="Two-step verification" actions={<Pill tone="ok" dot>On</Pill>} /></Card>
      <Card lg><SectionHeader title="Profile" lg actions={<Button size="sm">Save</Button>} /></Card>
    </Stack>
  );
}
