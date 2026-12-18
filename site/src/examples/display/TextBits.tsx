import { ContextPill, Eyebrow, Stack, TextDivider, IChart } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-sm">
      <ContextPill><IChart size={12} />Continuing to Analytics</ContextPill>
      <Eyebrow>Other ways to verify</Eyebrow>
      <TextDivider>or use another account</TextDivider>
    </Stack>
  );
}
