import { Table, TableCell, TableHead, TableRow } from '@pipeville/ui';

const ROWS = [
  ['GET', '/api/users', '200', '41 ms'],
  ['POST', '/api/sessions', '201', '88 ms'],
  ['GET', '/api/groups', '200', '23 ms'],
  ['DELETE', '/api/invites/91', '204', '19 ms'],
  ['GET', '/api/audit', '200', '130 ms'],
];

export default function Example() {
  return (
    <div className="pv-w-full">
      <Table label="Requests" columns="80px 1fr 70px 80px" striped>
        <TableHead columns={['Method', 'Path', 'Status', 'Time']} align={{ 3: 'end' }} />
        {ROWS.map(([m, p, s, t]) => (
          <TableRow key={p} size="sm">
            <TableCell mono>{m}</TableCell>
            <TableCell mono truncate>{p}</TableCell>
            <TableCell mono tone="muted">{s}</TableCell>
            <TableCell mono numeric align="end">{t}</TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  );
}
