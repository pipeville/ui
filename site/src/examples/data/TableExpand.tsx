import { CodeBlock, formatDuration, Pill, Stack, Table, TableCell, TableExpandRow, TableHead } from '@pipeville/ui';

const RUNS = [
  { id: 412, name: 'Import orders', failed: true, ms: 4_200, output: 'POST /orders 502\nretrying in 5 s\nPOST /orders 502\ngave up after 2 tries' },
  { id: 411, name: 'Import orders', failed: false, ms: 65_000, output: '218 orders, 3 new customers' },
  { id: 410, name: 'Send receipts', failed: false, ms: 820, output: '12 receipts sent' },
];

export default function Example() {
  return (
    <Stack className="pv-w-full">
      <Table label="Runs" columns="20px 60px 1fr 90px 80px" align={{ 4: 'end' }}>
        <TableHead columns={['', 'Run', 'Job', 'Result', 'Took']} />
        {RUNS.map((r) => (
          <TableExpandRow key={r.id} label={`run ${r.id}`} defaultOpen={r.failed} detail={<CodeBlock copy copyLabel={`Copy output of run ${r.id}`}>{r.output}</CodeBlock>}>
            <TableCell mono>{r.id}</TableCell>
            <TableCell>{r.name}</TableCell>
            <span role="cell"><Pill tone={r.failed ? 'bad' : 'ok'}>{r.failed ? 'Failed' : 'Done'}</Pill></span>
            <TableCell numeric tone="muted">{formatDuration(r.ms, { locale: 'en' })}</TableCell>
          </TableExpandRow>
        ))}
      </Table>
    </Stack>
  );
}
