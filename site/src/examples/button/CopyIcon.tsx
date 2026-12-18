import { CopyButton, Panel, PanelRow, Row, Text } from '@pipeville/ui';

export default function Example() {
  return (
    <Panel className="pv-w-full pv-max-w-sm">
      <PanelRow label="Client ID">
        <Row gap={4}>
          <Text mono>pipeville-dash</Text>
          <CopyButton value="pipeville-dash" iconOnly label="Copy client ID" />
        </Row>
      </PanelRow>
    </Panel>
  );
}
