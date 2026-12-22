import { useMemo, useState } from 'react';
import {
  ActiveFilters, Button, Card, FilterBar, FilterDateRange, FilterEmpty, FilterSearch, FilterSegment, FilterSelect, FilterToggle, FilterTokens,
  IDownload, IRefresh, Pill, Stack, Table, TableCell, TableHead, TableRow, filter, filterChips, filterRangePresets, memoryFilterStore, resolveRange, todayISO, useFilters,
} from '@pipeville/ui';

type Level = 'all' | 'error' | 'warn';
const APPS = [{ value: 'id', label: 'ID' }, { value: 'crm', label: 'CRM' }, { value: 'watchtower', label: 'Watchtower' }, { value: 'admin', label: 'Admin' }];
const today = todayISO();
const day = (n: number) => new Date(Date.parse(today) - n * 864e5).toISOString().slice(0, 10);
const EVENTS = [
  { id: 1, app: 'id', type: 'auth.login.failure', level: 'warn', date: day(0), actor: 'jonas' },
  { id: 2, app: 'crm', type: 'deal.update', level: 'info', date: day(1), actor: 'maya' },
  { id: 3, app: 'watchtower', type: 'monitor.down', level: 'error', date: day(2), actor: 'system' },
  { id: 4, app: 'id', type: 'user.locked', level: 'error', date: day(3), actor: 'system' },
  { id: 5, app: 'admin', type: 'group.member.add', level: 'info', date: day(9), actor: 'maya' },
  { id: 6, app: 'crm', type: 'payment.import.failed', level: 'error', date: day(20), actor: 'system' },
];

// In an app, leave out `store`: the filters then live in the address bar.
const store = memoryFilterStore();

export default function Example() {
  const f = useFilters({
    q: filter.text(), level: filter.one<Level>('all'), app: filter.many<string>(), since: filter.range('last-30-days'),
    type: filter.many<string>(), system: filter.bool(true),
  }, { store });
  const [refreshed, setRefreshed] = useState(0);
  const v = f.values;
  const range = resolveRange(v.since, today);
  const rows = useMemo(() => EVENTS.filter((e) =>
    (v.level === 'all' || e.level === v.level) && (!v.app.length || v.app.includes(e.app)) && (v.system || e.actor !== 'system')
    && (!v.type.length || v.type.some((t) => e.type.startsWith(t))) && (!range || (e.date >= range.start && e.date <= range.end))
    && (!v.q || `${e.type} ${e.actor}`.includes(v.q.toLowerCase())),
  ), [v, range]);

  return (
    <Stack gap={12} className="pv-w-full">
      <FilterBar label="Filter events" count={f.count}
        search={<FilterSearch label="Search events" placeholder="Type or actor" value={v.q} onChange={(q) => f.set({ q })} />}
        actions={<>
          <Button variant="ghost" size="sm" onClick={() => setRefreshed(refreshed + 1)} aria-label="Refresh"><IRefresh size={14} /></Button>
          <Button variant="secondary" size="sm"><IDownload size={14} />Export</Button>
        </>}
        more={<>
          <FilterTokens label="Event type" value={v.type} onChange={(type) => f.set({ type })} suggestions={['auth.', 'user.', 'deal.', 'monitor.', 'payment.']} />
          <FilterToggle label="System events" value={v.system} onChange={(system) => f.set({ system })} />
        </>}
        active={<ActiveFilters onClear={f.clear} summary={`${rows.length} of ${EVENTS.length} events`}
          chips={filterChips(f, {
            app: { label: 'App', format: (a) => APPS.find((x) => x.value === a)?.label ?? a },
            since: { label: 'Date', format: (s) => filterRangePresets.find((p) => p.id === s)?.label ?? s },
            type: { label: 'Type' }, system: { label: 'System events', format: () => 'hidden' },
          })} />}
      >
        <FilterSegment label="Level" value={v.level ?? 'all'} onChange={(level) => f.set({ level })}
          options={[{ value: 'all', label: 'All' }, { value: 'error', label: 'Errors', count: EVENTS.filter((e) => e.level === 'error').length }, { value: 'warn', label: 'Warnings' }]} />
        <FilterSelect label="App" multiple options={APPS} value={v.app} onChange={(app) => f.set({ app })} />
        <FilterDateRange label="Date" value={v.since} initial="last-30-days" onChange={(since) => f.set({ since })} />
      </FilterBar>
      {rows.length ? (
        <Table label="Events" columns="1.4fr 1fr 0.8fr 0.8fr">
          <TableHead columns={['Event', 'App', 'Actor', 'Date']} />
          {rows.map((e) => (
            <TableRow key={e.id}>
              <TableCell mono>{e.type}</TableCell>
              <TableCell>{APPS.find((a) => a.value === e.app)?.label}</TableCell>
              <TableCell tone="muted">{e.actor}</TableCell>
              <TableCell><Pill tone={e.level === 'error' ? 'bad' : e.level === 'warn' ? 'warn' : 'off'}>{e.date}</Pill></TableCell>
            </TableRow>
          ))}
        </Table>
      ) : <Card><FilterEmpty onClear={f.clear} /></Card>}
    </Stack>
  );
}
