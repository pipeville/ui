import { Card, Pill, SectionHeader, Table, TableCell, TableHead, TableLinkRow } from '@pipeville/ui';

const RUNS = [
  { id: 812, name: 'Nightly backup', status: <Pill tone="ok">Passed</Pill>, ms: '4,210' },
  { id: 811, name: 'Deploy web', status: <Pill tone="bad">Failed</Pill>, ms: '58,902' },
  { id: 810, name: 'Nightly backup', status: <Pill tone="ok">Passed</Pill>, ms: '4,180' },
];

export default function Example() {
  return (
    <Card className="pv-w-full">
      <SectionHeader title="Recent runs" />
      <Table bare label="Recent runs" columns="60px minmax(160px, 1fr) 90px 90px" minWidth={440}>
        <TableHead columns={['Run', 'Job', 'Status', 'Duration']} align={{ 3: 'end' }} />
        {RUNS.map((r) => (
          <TableLinkRow key={r.id} href="/docs/table">
            <TableCell className="pv-mono pv-muted">#{r.id}</TableCell>
            <TableCell className="pv-trunc pv-medium">{r.name}</TableCell>
            <TableCell>{r.status}</TableCell>
            <TableCell className="pv-num pv-text-right">{r.ms} ms</TableCell>
          </TableLinkRow>
        ))}
      </Table>
    </Card>
  );
}
