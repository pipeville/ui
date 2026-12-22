import { Button, CardFoot, CardRow, IPlus, Pill, QueryCard, RowTitle, SegmentedControl, Stack } from '@pipeville/ui';
import { useState } from 'react';

type State = 'loading' | 'error' | 'empty' | 'data';
const PROJECTS = [{ id: '1', name: 'Booking site', host: 'booking.example.com', live: true }, { id: '2', name: 'Watchtower', host: 'status.example.com', live: false }];

export default function Example() {
  const [state, setState] = useState<State>('data');
  // In an app: const query = useQuery(…)
  const query = {
    data: state === 'data' ? PROJECTS : state === 'empty' ? [] : undefined,
    error: state === 'error' ? new Error('The server answered 502.') : null,
    isPending: state === 'loading',
    refetch: () => setState('data'),
  };
  return (
    <Stack gap={12} className="pv-w-full">
      <SegmentedControl label="State" value={state} onChange={setState} options={(['loading', 'error', 'empty', 'data'] as const).map((v) => ({ value: v, label: v }))} />
      <QueryCard title="Projects" query={query} count={(projects) => projects.length} empty="No projects yet."
        actions={<Button size="sm" variant="secondary"><IPlus size={14} />Add</Button>} foot={<CardFoot>Updated a minute ago</CardFoot>}>
        {(projects) => projects.map((p) => (
          <CardRow key={p.id}>
            <RowTitle title={p.name} description={p.host} />
            <Pill tone={p.live ? 'ok' : 'off'}>{p.live ? 'Live' : 'Paused'}</Pill>
          </CardRow>
        ))}
      </QueryCard>
    </Stack>
  );
}
