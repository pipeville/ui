import { Field, Grid } from '@pipeville/ui';

export default function Example() {
  return (
    <Grid columns="repeat(auto-fill, minmax(220px, 1fr))" gap={16} className="pv-w-full">
      <Field label="Medium (md)" inputClass="pv-md" placeholder="38px" />
      <Field label="Small (sm)" inputClass="pv-sm" placeholder="34px" />
      <Field label="Mono" inputClass="pv-mono" defaultValue="pipeville-dash" />
      <Field label="Read only" readOnly value="maya@pipeville.io" hint="Ask an admin to change your email." />
      <Field label="Disabled" disabled value="Not editable" />
    </Grid>
  );
}
