import { Button, Card, Checkbox, Field, Grid, ISend } from '@pipeville/ui';

export default function Example() {
  return (
    <Card as="form" padded="sm" subtle className="pv-w-full" onSubmit={(e) => e.preventDefault()}>
      <Grid columns="repeat(auto-fit, minmax(180px, 1fr))" align="end">
        <Field label="Email" type="email" placeholder="name@example.com" />
        <Field label="Name" placeholder="They can change it" />
        <Button type="submit"><ISend size={14} />Send invite</Button>
      </Grid>
      <Checkbox>Make them an administrator</Checkbox>
    </Card>
  );
}
