import { Pill } from '@pipeville/ui';

export default function Example() {
  return (
    <>
      <Pill tone="ok">Active</Pill>
      <Pill tone="admin">Admin</Pill>
      <Pill tone="off">Disabled</Pill>
      <Pill tone="warn">Reset pending</Pill>
      <Pill tone="bad">Locked</Pill>
      <Pill tone="info">Beta</Pill>
      <Pill tone="ok" dot>Enabled</Pill>
      <Pill tone="warn" dot>Invited · 5 days left</Pill>
    </>
  );
}
