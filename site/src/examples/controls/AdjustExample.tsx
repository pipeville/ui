import { useState } from 'react';
import { Card, ChoiceChips, ControlRow, SliderRow, Stack, SwatchPicker, Text } from '@pipeville/ui';

const BACKGROUNDS = [
  { value: 'paper', color: '#f4efe6', label: 'Paper' },
  { value: 'ink', color: '#1b1d22', label: 'Ink' },
  { value: 'sage', color: '#b7c9a8', label: 'Sage' },
  { value: 'blush', color: '#f2c4c4', label: 'Blush' },
];

// A cover's settings: sliders with a reset to their default, a few choices as chips, and colour swatches.
export default function Example() {
  const [scale, setScale] = useState(0.8);
  const [rotate, setRotate] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const [fit, setFit] = useState<'cover' | 'contain' | ''>('cover');
  const [bg, setBg] = useState('paper');
  return (
    <Card padded width="sm">
      <Stack gap={4}>
        <SliderRow label="Scale" hint="Size of the picture on the cover" value={scale} onChange={setScale} min={0.2} max={1.5} pct def={0.8} />
        <SliderRow label="Rotate" value={rotate} onChange={setRotate} min={-45} max={45} step={1} unit="°" def={0} />
        <SliderRow label="Opacity" value={opacity} onChange={setOpacity} min={0} max={1} pct def={1} />
        <ControlRow label="Fit">
          <ChoiceChips label="Fit" value={fit} onChange={setFit} options={[{ value: 'cover', label: 'Cover' }, { value: 'contain', label: 'Contain' }]} />
        </ControlRow>
        <ControlRow label="Background" hint="Behind the picture, where it doesn't reach">
          <SwatchPicker label="Background" value={bg} onChange={setBg} options={BACKGROUNDS} none={{ value: 'none', label: 'Transparent' }} />
        </ControlRow>
        <Text size="xs" tone="muted">Background: {bg}</Text>
      </Stack>
    </Card>
  );
}
