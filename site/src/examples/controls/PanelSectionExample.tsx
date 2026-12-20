import { useState } from 'react';
import { Card, ChoiceChips, ControlRow, IconButton, PanelSection, SliderRow, Switch, IRefresh } from '@pipeville/ui';

// An inspector: each group folds away, and a folded group says what is set inside it.
export default function Example() {
  const [scale, setScale] = useState(0.8);
  const [rotate, setRotate] = useState(0);
  const [grain, setGrain] = useState(true);
  const [amount, setAmount] = useState(0.4);
  const [blend, setBlend] = useState<'soft' | 'hard' | ''>('soft');
  return (
    <Card padded width="sm">
      <PanelSection title="Layout" summary={`${Math.round(scale * 100)}% · ${rotate}°`}
        aside={<IconButton label="Reset layout" onClick={() => { setScale(0.8); setRotate(0); }}><IRefresh size={14} /></IconButton>}>
        <SliderRow label="Scale" value={scale} onChange={setScale} min={0.2} max={1.5} pct def={0.8} />
        <SliderRow label="Rotate" value={rotate} onChange={setRotate} min={-45} max={45} step={1} unit="°" def={0} />
      </PanelSection>
      <PanelSection title="Grain" defaultOpen={false} summary={grain ? `${blend === 'hard' ? 'Hard' : 'Soft'} light · ${Math.round(amount * 100)}%` : 'Off'}
        aside={<Switch label="Grain" checked={grain} onChange={setGrain} />}>
        <SliderRow label="Amount" value={amount} onChange={setAmount} min={0} max={1} pct def={0.4} disabled={!grain} />
        <ControlRow label="Blend">
          <ChoiceChips label="Blend" value={blend} onChange={setBlend} options={[{ value: 'soft', label: 'Soft light' }, { value: 'hard', label: 'Hard light' }]} />
        </ControlRow>
      </PanelSection>
    </Card>
  );
}
