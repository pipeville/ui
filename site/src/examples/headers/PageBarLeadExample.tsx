import { useState } from 'react';
import { Button, PageBar, SegmentedControl, Stack, Text, IBolt } from '@pipeville/ui';

// A page that leads with tabs instead of a title: `label` names it for screen readers, `lead` holds the tabs.
// Narrow the frame: the actions move to a second line instead of running over the tabs.
export default function Example() {
  const [tab, setTab] = useState<'style' | 'image'>('style');
  return (
    <Stack gap={0} className="pv-w-full">
      <PageBar label="Prompt"
        lead={<SegmentedControl label="Prompt" value={tab} onChange={setTab} options={[{ value: 'style', label: 'Style' }, { value: 'image', label: 'Image' }]} />}
        actions={<><Button variant="secondary" size="sm">Presets</Button><Button variant="secondary" size="sm">History</Button><Button size="sm"><IBolt size={14} />Generate</Button></>} />
      <Text size="sm" tone="muted">{tab === 'style' ? 'Style settings go here.' : 'Image settings go here.'}</Text>
    </Stack>
  );
}
