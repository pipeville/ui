import { CopyField, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-md">
      <CopyField label="API key" value="pk_live_7f3a9c41d2" hint="Shown once. Keep it somewhere safe." />
      <CopyField label="Invite link" size="sm" mono={false} value="https://id.pipeville.dev/invite/8Kd2" />
    </Stack>
  );
}
