import { useState } from 'react';
import { FilterDateRange, FilterSelect, FilterToggle, FilterTokens, Row } from '@pipeville/ui';

const STATUS = [{ value: 'lead', label: 'Lead', count: 4 }, { value: 'active', label: 'Active', count: 9 }, { value: 'done', label: 'Done', count: 21 }, { value: 'lost', label: 'Lost', count: 3 }];

export default function Example() {
  const [status, setStatus] = useState<string | null>('active');
  const [owner, setOwner] = useState<string | null>(null);
  const [range, setRange] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>(['wordpress']);
  const [removed, setRemoved] = useState(false);
  return (
    <Row gap={8} wrap>
      <FilterSelect label="Status" options={STATUS} value={status} onChange={setStatus} />
      <FilterSelect label="Owner" placeholder="Anyone" options={[{ value: 'kamil', label: 'Kamil' }, { value: 'brother', label: 'Michał' }]} value={owner} onChange={setOwner} />
      <FilterDateRange label="Created" value={range} onChange={setRange} />
      <FilterTokens label="Tags" value={tags} onChange={setTags} suggestions={['wordpress', 'shop', 'pro-bono', 'retainer']} />
      <FilterToggle label="Removed too" value={removed} onChange={setRemoved} />
    </Row>
  );
}
