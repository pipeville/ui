import { ActiveFilters, AddFilter, FilterBar, FilterDateRange, filter, filterChips, memoryFilterStore, useFilters } from '@pipeville/ui';

const store = memoryFilterStore('country=PL&device=mobile');

export default function Example() {
  const f = useFilters({ since: filter.range('last-7-days'), country: filter.many(), device: filter.many(), path: filter.many(), source: filter.many() }, { store });
  const add = (key: string, value: string) => {
    const cur = f.values[key as 'country'];
    if (!cur.includes(value)) f.set({ [key]: [...cur, value] });
  };
  return (
    <FilterBar label="Filter traffic" count={f.count}
      active={<ActiveFilters onClear={f.clear} chips={filterChips(f, { country: { label: 'Country' }, device: { label: 'Device' }, path: { label: 'Page' }, source: { label: 'Source' } })} />}>
      <FilterDateRange value={f.values.since} onChange={(since) => f.set({ since })} allTime={false} initial="last-7-days" />
      <AddFilter onAdd={add} fields={[
        { key: 'country', label: 'Country', options: [{ value: 'PL', label: 'Poland', count: 812 }, { value: 'DE', label: 'Germany', count: 140 }, { value: 'US', label: 'United States', count: 96 }] },
        { key: 'device', label: 'Device', options: [{ value: 'desktop', label: 'Desktop' }, { value: 'mobile', label: 'Mobile' }, { value: 'tablet', label: 'Tablet' }] },
        { key: 'source', label: 'Source', options: [{ value: 'google', label: 'Google' }, { value: 'direct', label: 'Direct' }, { value: 'linkedin', label: 'LinkedIn' }] },
        { key: 'path', label: 'Page', placeholder: '/pricing' },
      ]} />
    </FilterBar>
  );
}
