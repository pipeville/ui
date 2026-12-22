import { useState } from 'react';
import { LoadMore, QueryView, SegmentedControl, Stack, Table, TableCell, TableHead, TableRow } from '@pipeville/ui';

const PEOPLE = [['Ada Berg', 'Editor'], ['Jan Kowal', 'Viewer']];
type State = 'loading' | 'error' | 'empty' | 'data';

export default function Example() {
  const [state, setState] = useState<State>('loading');
  const query = {
    data: state === 'data' ? PEOPLE : state === 'empty' ? [] : undefined,
    error: state === 'error' ? new Error('The server did not answer.') : null,
    isPending: state === 'loading',
    refetch: () => setState('data'),
  };
  return (
    <Stack gap={12} className="pv-w-full">
      <SegmentedControl label="State" value={state} onChange={setState} options={(['loading', 'error', 'empty', 'data'] as const).map((value) => ({ value, label: value }))} />
      <Table label="People" columns="1fr 120px 80px">
        <TableHead columns={['Name', 'Role', 'Apps']} />
        <QueryView query={query} empty="Nobody here yet.">
          {(people) => people.map(([name, role]) => (
            <TableRow key={name}><TableCell>{name}</TableCell><TableCell tone="muted">{role}</TableCell><TableCell>3</TableCell></TableRow>
          ))}
        </QueryView>
      </Table>
      {state === 'data' && <LoadMore hasMore shown={2} total={1204} onLoadMore={() => setState('loading')} />}
    </Stack>
  );
}
