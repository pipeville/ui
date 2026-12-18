import { useState } from 'react';
import { SearchInput, SegmentedControl, Toolbar } from '@pipeville/ui';

export default function Example() {
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  return (
    <Toolbar className="pv-w-full">
      <SegmentedControl label="Filter users" value={tab} onChange={setTab} options={[
        { value: 'all', label: 'All', count: 7 },
        { value: 'nofa', label: '2FA off', count: 2, countColor: 'var(--warn)' },
        { value: 'disabled', label: 'Disabled', count: 1 },
      ]} />
      <SearchInput label="Filter users" placeholder="Filter by name, email, group" value={q} onChange={setQ} />
    </Toolbar>
  );
}
