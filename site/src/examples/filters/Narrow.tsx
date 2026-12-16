import { useState } from 'react';
import { Button, FilterBar, FilterSearch, FilterSegment, FilterSelect, IPlus } from '@pipeville/ui';

export default function Example() {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');
  const [kind, setKind] = useState<string | null>('host');
  return (
    <div style={{ width: 360, maxWidth: '100%' }}>
      <FilterBar label="Filters" count={(tab !== 'all' ? 1 : 0) + (kind ? 1 : 0)}
        search={<FilterSearch value={q} onChange={setQ} placeholder="Search resources" />}
        actions={<Button size="sm" aria-label="Add resource"><IPlus size={14} /></Button>}>
        <FilterSegment label="Health" value={tab} onChange={setTab} options={[{ value: 'all', label: 'All' }, { value: 'attention', label: 'Needs a look' }]} />
        <FilterSelect label="Kind" options={[{ value: 'host', label: 'Host' }, { value: 'site', label: 'Site' }, { value: 'zone', label: 'Zone' }]} value={kind} onChange={setKind} />
      </FilterBar>
    </div>
  );
}
