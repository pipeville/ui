import { Field, FormGrid } from '@pipeville/ui';

export default function Example() {
  return (
    <FormGrid className="pv-w-full">
      <Field label="Medium" size="md" placeholder="38px" />
      <Field label="Small" size="sm" placeholder="34px" />
      <Field label="Mono" mono defaultValue="pipeville-dash" />
      <Field label="Tax ID" info="Ten digits, without dashes. We check it against the public register." placeholder="1234567890" />
    </FormGrid>
  );
}
