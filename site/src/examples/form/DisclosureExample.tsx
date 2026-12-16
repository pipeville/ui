import { Disclosure, Field, Grid } from '@pipeville/ui';

export default function Example() {
  return (
    <Disclosure summary="Advanced" className="w-full max-w-md">
      <Grid columns={2} gap={16}>
        <Field label="Client ID" inputClass="mono" placeholder="generated" hint="Optional. Letters, digits, . _ -" />
        <Field label="Callback path" inputClass="mono" placeholder="/auth/callback" />
      </Grid>
    </Disclosure>
  );
}
