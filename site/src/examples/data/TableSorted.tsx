import { useState } from 'react';
import { Pill, Table, TableCell, TableHead, TableRow, type TableSort } from '@pipeville/ui';

const FILES = [
  { name: 'annual-report-2026.pdf', kind: 'Document', size: 2480, changed: '2026-12-21' },
  { name: 'logo.svg', kind: 'Image', size: 4, changed: '2026-11-02' },
  { name: 'opening-night.mp4', kind: 'Video', size: 184200, changed: '2026-12-28' },
];
const KEYS = ['name', 'kind', 'size', 'changed'] as const;

export default function Example() {
  const [sort, setSort] = useState<TableSort | null>({ column: 3, direction: 'desc' });
  const key = sort && KEYS[sort.column];
  const rows = key ? FILES.toSorted((a, b) => (a[key] < b[key] ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1)) : FILES;
  return (
    <Table label="Files" columns="minmax(0, 1fr) auto auto auto" align={{ 2: 'end' }} stack minWidth={480}>
      <TableHead columns={['Name', 'Kind', 'Size', 'Changed']} sortable={[0, 2, 3]} sort={sort} onSortChange={setSort} />
      {rows.map((f) => (
        <TableRow key={f.name}>
          <TableCell weight="medium" truncate>{f.name}</TableCell>
          <TableCell><Pill>{f.kind}</Pill></TableCell>
          <TableCell numeric nowrap>{f.size.toLocaleString('en-GB')} kB</TableCell>
          <TableCell tone="muted" nowrap>{f.changed}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
