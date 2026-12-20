import { useState } from 'react';
import {
  IconButton, Menu, MenuCheckboxItem, MenuItem, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuSeparator, Row, IMore, IX,
} from '@pipeville/ui';

type Stage = 'draft' | 'review' | 'live';

// A line's ⋯ menu: pick a stage and an owner (the check marks the current one), flip a setting, and run an action that
// keeps the menu open and reports back in its footer.
export default function Example() {
  const [stage, setStage] = useState<Stage>('review');
  const [owner, setOwner] = useState('maya');
  const [archived, setArchived] = useState(false);
  const [queued, setQueued] = useState(12);
  const [status, setStatus] = useState<string | null>(null);
  const cancelQueued = () => {
    setStatus('Working…');
    setTimeout(() => { setStatus(`Removed ${queued} from the queue.`); setQueued(0); }, 600);
  };
  return (
    <Row justify="end" align="start" className="pv-w-full demo-h-360">
      <Menu label="Line actions" footer={status} trigger={(open) => (
        <IconButton label="Line actions" aria-haspopup="menu" aria-expanded={open}><IMore size={16} /></IconButton>
      )}>
        <MenuLabel>Stage</MenuLabel>
        <MenuRadioGroup label="Stage" value={stage} onValueChange={setStage}>
          <MenuRadioItem value="draft">Draft</MenuRadioItem>
          <MenuRadioItem value="review">In review</MenuRadioItem>
          <MenuRadioItem value="live">Live</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuLabel>Owner</MenuLabel>
        <MenuRadioGroup label="Owner" value={owner} onValueChange={setOwner}>
          <MenuRadioItem value="maya">Maya</MenuRadioItem>
          <MenuRadioItem value="tom">Tom</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuCheckboxItem checked={archived} onCheckedChange={setArchived}>Show archived</MenuCheckboxItem>
        <MenuItem icon={<IX size={15} />} closeOnClick={false} disabled={queued === 0} onClick={cancelQueued}>Cancel queued renders</MenuItem>
      </Menu>
    </Row>
  );
}
