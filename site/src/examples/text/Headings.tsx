import { Heading, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={8}>
      <Heading level={1} size="xl">xl · 28px</Heading>
      <Heading level={1}>lg · 24px (h1 default)</Heading>
      <Heading level={2}>md · 20px (h2 default)</Heading>
      <Heading level={3}>sm · 15px (h3 default)</Heading>
      <Heading level={4}>xs · 14px (h4 default)</Heading>
      <Heading level={2} mono>ops (mono)</Heading>
    </Stack>
  );
}
