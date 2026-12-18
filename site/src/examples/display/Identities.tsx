import { Identity, Panel, Stack } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-sm">
      <Panel row>
        <Identity name="Maya Lindqvist" detail="maya@pipeville.io" avatar="dark" />
      </Panel>
      <Identity name="Tomasz Wrona" detail="tomasz@pipeville.io" suffix="· you" href="#identity" />
      <Identity name="Sam Okafor" detail="Invited · 5 days left" avatar="dashed" />
      <Identity size="sm" name="Priya Raman" detail="priya@pipeville.io" />
      <Identity size="lg" name="Jonas Becker" detail="jonas@pipeville.io" />
    </Stack>
  );
}
