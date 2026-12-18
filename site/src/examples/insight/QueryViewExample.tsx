import { Card, QueryView, SegmentedControl, Stack, TableCell, Table, TableRow } from '@pipeville/ui';
import { useState } from 'react';

type State = 'loading' | 'error' | 'empty' | 'data';
const rows = [{ id: '1', name: 'Booking site' }, { id: '2', name: 'Watchtower' }];

export default function Example() {
  const [state, setState] = useState<State>('data');
  const query = {
    data: state === 'data' ? rows : state === 'empty' ? [] : undefined,
    error: state === 'error' ? new Error('The server answered 502.') : null,
    isPending: state === 'loading',
    refetch: () => setState('data'),
  };
  return (
    <Stack gap={12} className="pv-w-full">
      <SegmentedControl label="State" value={state} onChange={setState} options={(['loading', 'error', 'empty', 'data'] as const).map((v) => ({ value: v, label: v }))} />
      <Card>
        <QueryView query={query} empty="No projects yet.">
          {(data) => (
            <Table label="Projects" columns="1fr" bare>
              {data.map((r) => <TableRow key={r.id}><TableCell>{r.name}</TableCell></TableRow>)}
            </Table>
          )}
        </QueryView>
      </Card>
    </Stack>
  );
}
