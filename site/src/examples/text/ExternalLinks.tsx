import { ExternalLink, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack>
      <ExternalLink href="https://dentim.pl">dentim.pl</ExternalLink>
      <Stack gap={4}>
        <ExternalLink iconFirst href="https://analytics.pipeville.dev">Site overview</ExternalLink>
        <Text tone="muted" size="xs">Visitors, pages and sources</Text>
      </Stack>
    </Stack>
  );
}
