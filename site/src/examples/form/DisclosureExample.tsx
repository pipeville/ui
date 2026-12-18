import { Disclosure, Field, Grid } from '@pipeville/ui';

export default function Example() {
  return (
    <Disclosure summary="Advanced" className="pv-w-full pv-max-w-md">
      <Grid columns={2} gap={16}>
        <Field label="Client ID" inputClass="pv-mono" placeholder="generated" hint="Optional. Letters, digits, . _ -" />
        <Field label="Callback path" inputClass="pv-mono" placeholder="/auth/callback" />
      </Grid>
    </Disclosure>
  );
}
