import { Eyebrow, OptionButton, Stack, Text, IChevronRight, IKey, IMail } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={8} className="pv-w-full pv-max-w-sm">
      <Eyebrow>Other ways to verify</Eyebrow>
      <OptionButton>
        <IMail size={18} className="pv-muted" />
        <Text grow>Email me a code <Text tone="muted">· ma•••@pipeville.io</Text></Text>
        <IChevronRight size={14} className="pv-faint" />
      </OptionButton>
      <OptionButton>
        <IKey size={18} className="pv-muted" />
        <Text grow>Use a recovery code</Text>
        <IChevronRight size={14} className="pv-faint" />
      </OptionButton>
    </Stack>
  );
}
