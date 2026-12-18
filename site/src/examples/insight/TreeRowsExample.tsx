import { Card, Pill, Table, TableCell, TableHead, TreeRows } from '@pipeville/ui';

interface Res { id: string; name: string; kind: string; status: 'ok' | 'warn'; children?: Res[] }

const data: Res[] = [
  { id: 'frog', name: 'frog', kind: 'Host', status: 'ok', children: [
    { id: 'frog/watchtower-api', name: 'watchtower-api', kind: 'Container', status: 'ok' },
    { id: 'frog/telemetry-db', name: 'telemetry-db', kind: 'Container', status: 'warn', children: [
      { id: 'frog/telemetry-db/vol', name: 'telemetry-data', kind: 'Volume', status: 'ok' },
    ] },
  ] },
  { id: 'cf', name: 'pipeville.dev', kind: 'Zone', status: 'ok', children: [
    { id: 'cf/watchtower', name: 'watchtower.pipeville.dev', kind: 'DNS record', status: 'ok' },
  ] },
  { id: 'gh', name: 'pipeville-suite', kind: 'Repository', status: 'ok' },
];

export default function Example() {
  return (
    <Card>
      <Table label="Resources" columns="minmax(220px, 2fr) 1fr 90px" bare tree>
        <TableHead columns={['Name', 'Kind', 'Status']} />
        <TreeRows
          items={data}
          getId={(r) => r.id}
          getChildren={(r) => r.children}
          defaultExpanded={['frog']}
          renderCells={(r) => [
            r.name,
            <TableCell key="k" tone="muted" size="sm">{r.kind}</TableCell>,
            <TableCell key="s"><Pill tone={r.status} dot>{r.status === 'ok' ? 'OK' : 'Check'}</Pill></TableCell>,
          ]}
        />
      </Table>
    </Card>
  );
}
