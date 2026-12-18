import { Button, Field, Grid } from '@pipeville/ui';

export default function Example() {
  return (
    <Grid columns={1} gap={24} className="pv-w-full pv-max-w-lg">
      <Grid columns={3} align="end">
        <Field label="Current" type="password" inputClass="pv-md" />
        <Field label="New" type="password" inputClass="pv-md" />
        <Field label="Confirm" type="password" inputClass="pv-md" />
      </Grid>
      <Grid columns={2} gap={8} keep>
        <Button variant="secondary">Cancel</Button>
        <Button>Allow</Button>
      </Grid>
    </Grid>
  );
}
