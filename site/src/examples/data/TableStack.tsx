import { useState } from 'react';
import { DateInput, Input, NumberInput, Table, TableCell, TableHead, TableRow } from '@pipeville/ui';

const TICKETS = [
  { id: 1, name: 'Early bird', price: 4900, until: '2026-12-31', note: 'First 50 seats' },
  { id: 2, name: 'Standard', price: 7900, until: '2027-03-12', note: '' },
  { id: 3, name: 'Student', price: 3900, until: '2027-03-12', note: 'With a card' },
];

export default function Example() {
  const [rows, setRows] = useState(TICKETS);
  const set = (id: number, part: Partial<(typeof TICKETS)[number]>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...part } : r)));
  return (
    <Table label="Tickets" columns="minmax(0, 1fr) 110px 150px minmax(0, 1fr)" minWidth={620} stack>
      <TableHead columns={['Ticket', 'Price', 'On sale until', 'Note']} />
      {rows.map((r) => (
        <TableRow key={r.id}>
          <TableCell weight="medium">{r.name}</TableCell>
          <TableCell><NumberInput variant="cell" label={`Price of ${r.name}`} locale="en-GB" scale={100} prefix="€" value={r.price} onChange={(price) => set(r.id, { price: price ?? 0 })} /></TableCell>
          <TableCell><DateInput variant="cell" label={`${r.name} on sale until`} locale="en-GB" value={r.until} onChange={(until) => set(r.id, { until: until ?? r.until })} /></TableCell>
          <TableCell><Input variant="cell" aria-label={`Note on ${r.name}`} placeholder="Add a note" value={r.note} onChange={(e) => set(r.id, { note: e.target.value })} /></TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
