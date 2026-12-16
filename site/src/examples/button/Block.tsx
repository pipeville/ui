import { Button, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={8} className="w-full max-w-sm">
      <Button block>Continue</Button>
      <Button block variant="secondary">Use another account</Button>
    </Stack>
  );
}
