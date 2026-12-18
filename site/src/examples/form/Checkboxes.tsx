import { useState } from 'react';
import { Button, Checkbox, Stack } from '@pipeville/ui';

export default function Example() {
  const [stored, setStored] = useState(false);
  return (
    <Stack gap={14} className="pv-w-full pv-max-w-sm">
      <Checkbox checked={stored} onChange={(e) => setStored(e.target.checked)}>I've stored these somewhere safe</Checkbox>
      <Checkbox defaultChecked description="Skips the code on this browser. Sign out to forget it.">Remember this device for 30 days</Checkbox>
      <Checkbox disabled>Unavailable option</Checkbox>
      <Button block disabled={!stored}>Done</Button>
    </Stack>
  );
}
