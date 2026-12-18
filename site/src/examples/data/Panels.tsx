import { Identity, Panel, PanelRow, Stack, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Stack gap={16} className="pv-w-full pv-max-w-sm">
      <Panel>
        <PanelRow label="App"><Text weight="medium">Grafana</Text></PanelRow>
        <PanelRow label="Signed in as"><Text truncate>priya@pipeville.io</Text></PanelRow>
      </Panel>
      <Panel row>
        <Identity name="Priya Shah" detail="priya@pipeville.io" avatar="dark" />
      </Panel>
    </Stack>
  );
}
