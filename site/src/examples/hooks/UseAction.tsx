import { Button, ErrorAlert, Row, Stack, useAction, useToast } from '@pipeville/ui';

const save = async (fail: boolean) => {
  await new Promise((r) => setTimeout(r, 700));
  if (fail) throw new Error('The server said no. Try again.');
};

export default function Example() {
  const toast = useToast();
  const action = useAction(async (fail: boolean) => { await save(fail); toast('Saved'); });
  return (
    <Stack className="pv-w-full pv-max-w-sm">
      <ErrorAlert error={action.error} />
      <Row>
        <Button busy={action.busy} onClick={() => action.run(false)}>Save</Button>
        <Button variant="secondary" busy={action.busy} onClick={() => action.run(true)}>Save (fails)</Button>
      </Row>
    </Stack>
  );
}
