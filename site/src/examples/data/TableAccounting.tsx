import { useState } from 'react';
import { Button, Drawer, KeyValue, Pill, SelectionBar, Table, TableCell, TableHead, TableRow, TableSelectAll, TableSelectCell, useGridSelection } from '@pipeville/ui';

const ROWS = [
  { id: 'INV/0042', customer: 'Harbour Coffee', net: 1240, paid: true },
  { id: 'INV/0043', customer: 'Studio Møller', net: 860.5, paid: false },
  { id: 'INV/0044', customer: 'Nordic Timber', net: 12400, paid: false },
  { id: 'INV/0045', customer: 'Łódź Paper Mill', net: 312.99, paid: true },
];
const money = (n: number) => n.toLocaleString('en-GB', { minimumFractionDigits: 2 });

export default function Example() {
  const selection = useGridSelection(ROWS.map((r) => r.id));
  const [open, setOpen] = useState<(typeof ROWS)[number] | null>(null);
  return (
    <div className="pv-w-full">
      <Table label="Invoices" columns="24px 1fr 1.6fr 1fr 64px" minWidth={560} align={{ 3: 'end' }} stickyHead>
        <TableHead columns={[<TableSelectAll key="all" selection={selection} />, 'Number', 'Customer', 'Net', 'Status']} />
        {ROWS.map((r) => (
          <TableRow key={r.id} selected={selection.has(r.id)} onClick={() => setOpen(r)}>
            <TableSelectCell selection={selection} id={r.id} label={r.id} />
            <TableCell mono>{r.id}</TableCell>
            <TableCell truncate>{r.customer}</TableCell>
            <TableCell numeric>{money(r.net)}</TableCell>
            <TableCell><Pill tone={r.paid ? 'ok' : 'warn'}>{r.paid ? 'Paid' : 'Due'}</Pill></TableCell>
          </TableRow>
        ))}
        <TableRow total>
          <TableCell /><TableCell>Total</TableCell><TableCell /><TableCell numeric>{money(ROWS.reduce((sum, r) => sum + r.net, 0))}</TableCell><TableCell />
        </TableRow>
      </Table>
      <SelectionBar selection={selection}><Button size="sm" variant="secondary">Export</Button></SelectionBar>
      {open && (
        <Drawer title={open.id} subtitle={open.customer} onClose={() => setOpen(null)}>
          <KeyValue label="Net">{money(open.net)}</KeyValue>
          <KeyValue label="Status">{open.paid ? 'Paid' : 'Due'}</KeyValue>
        </Drawer>
      )}
    </div>
  );
}
