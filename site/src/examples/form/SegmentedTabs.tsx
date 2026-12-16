import { useState } from 'react';
import { SegmentedControl } from '@pipeville/ui';

type Tab = 'all' | 'nofa' | 'disabled';

export default function Example() {
  const [tab, setTab] = useState<Tab>('all');
  return (
    <SegmentedControl label="Filter users" value={tab} onChange={setTab} options={[
      { value: 'all', label: 'All', count: 7 },
      { value: 'nofa', label: '2FA off', count: 2, countColor: 'var(--warn)' },
      { value: 'disabled', label: 'Disabled', count: 1 },
    ]} />
  );
}
