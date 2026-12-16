import { useState } from 'react';
import { SegmentedControl, Text } from '@pipeville/ui';

export default function Example() {
  const [type, setType] = useState<'confidential' | 'public'>('confidential');
  return (
    <div className="field">
      <span className="lbl" id="ex-ctype">Client type</span>
      <SegmentedControl kind="radio" labelledBy="ex-ctype" className="self-start" value={type} onChange={setType} options={[
        { value: 'confidential', label: <>Confidential <Text tone="muted">server-side app</Text></> },
        { value: 'public', label: <>Public <Text tone="muted">SPA / native</Text></> },
      ]} />
    </div>
  );
}
