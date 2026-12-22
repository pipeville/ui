import { useState } from 'react';
import { DateInput, NumberInput, Select, Table, TableCell, TableHead, TableRow } from '@pipeville/ui';

interface Line { id: number; date: string | null; kind: 'work' | 'goods'; amount: number | null }

export default function Example() {
  const [lines, setLines] = useState<Line[]>([{ id: 1, date: '2026-03-02', kind: 'work', amount: 120000 }, { id: 2, date: '2026-03-09', kind: 'goods', amount: 4599 }]);
  const set = (id: number, change: Partial<Line>) => setLines((all) => all.map((l) => (l.id === id ? { ...l, ...change } : l)));
  return (
    <div className="pv-w-full">
      <Table label="Lines" columns="160px 1fr 140px" minWidth={440} align={{ 2: 'end' }}>
        <TableHead columns={['Date', 'Kind', 'Amount']} />
        {lines.map((l) => (
          <TableRow key={l.id}>
            <TableCell><DateInput variant="cell" label={`Date, line ${l.id}`} value={l.date} onChange={(date) => set(l.id, { date })} /></TableCell>
            <TableCell><Select variant="cell" aria-label={`Kind, line ${l.id}`} value={l.kind} onChange={(kind) => set(l.id, { kind })} options={[{ value: 'work', label: 'Work' }, { value: 'goods', label: 'Goods' }]} /></TableCell>
            <TableCell><NumberInput variant="cell" label={`Amount, line ${l.id}`} scale={100} value={l.amount} onChange={(amount) => set(l.id, { amount })} /></TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  );
}
