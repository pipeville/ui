import { Brand, CardLoader, CenteredShell } from '@pipeville/ui';

export default function Example() {
  return (
    <CenteredShell brand={<Brand tag="id" />} tools={null}>
      <CardLoader label="Loading sign-in…" />
    </CenteredShell>
  );
}
