import { ActiveFilters, filter, FilterBar, filterChips, FilterSelect, FilterSegment, memoryFilterStore, SavedViews, useFilters, useSavedViews } from '@pipeville/ui';
import { useState } from 'react';

type Kind = 'all' | 'error' | 'change';
const APPS = [{ value: 'crm', label: 'CRM' }, { value: 'id', label: 'ID' }, { value: 'watchtower', label: 'Watchtower' }];

export default function Example() {
  const [store] = useState(() => memoryFilterStore('kind=error'));
  const f = useFilters({ kind: filter.one<Kind>('all'), app: filter.many<string>() }, { store });
  const views = useSavedViews(f, 'docs-example-audit');
  return (
    <FilterBar
      count={f.count}
      actions={<SavedViews views={views} />}
      active={<ActiveFilters chips={filterChips(f, { kind: { label: 'Kind' }, app: { label: 'App', format: (v) => APPS.find((a) => a.value === v)?.label ?? v } })} onClear={f.clear} />}
    >
      <FilterSegment<Kind> label="Kind" value={f.values.kind ?? 'all'} onChange={(kind) => f.set({ kind })} options={[{ value: 'all', label: 'All' }, { value: 'error', label: 'Errors' }, { value: 'change', label: 'Changes' }]} />
      <FilterSelect label="App" multiple options={APPS} value={f.values.app} onChange={(app) => f.set({ app })} />
    </FilterBar>
  );
}
