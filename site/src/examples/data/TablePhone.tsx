import { Pill, Table, TableCell, TableHead, TableLinkRow } from '@pipeville/ui';

const INCIDENTS = [
  { id: 31, monitor: 'Booking site', lasted: '12 min', cause: 'HTTP 502', started: '22 Dec, 04:10' },
  { id: 30, monitor: 'Payments webhook', lasted: '1 h 4 min', cause: 'Timeout', started: '19 Dec, 21:32' },
  { id: 29, monitor: 'Mail relay', lasted: '3 min', cause: 'DNS', started: '11 Dec, 09:05' },
];

export default function Example() {
  return (
    <Table label="Incidents" columns="minmax(0, 1fr) 90px 100px 130px" minWidth={520} align={{ 1: 'end' }} phone={{ hide: [2, 3] }}>
      <TableHead columns={['Monitor', 'Lasted', 'Cause', 'Started']} />
      {INCIDENTS.map((i) => (
        <TableLinkRow key={i.id} href="/docs/table">
          <TableCell weight="medium" truncate>{i.monitor}</TableCell>
          <TableCell numeric>{i.lasted}</TableCell>
          <TableCell><Pill tone="bad">{i.cause}</Pill></TableCell>
          <TableCell tone="muted" size="sm">{i.started}</TableCell>
        </TableLinkRow>
      ))}
    </Table>
  );
}
