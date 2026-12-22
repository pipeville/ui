import { Chip, ChipList, IconButton, Identity, IEdit, Pill, Table, TableCell, TableHead, TableRow } from '@pipeville/ui';

const ROWS = [
  { name: 'Maya Lindqvist', email: 'maya@pipeville.io', groups: ['admins'], status: <Pill tone="admin">Admin</Pill> },
  { name: 'Tomasz Wrona', email: 'tomasz@pipeville.io', groups: ['ops', 'editors'], status: <Pill tone="ok">Active</Pill> },
  { name: 'Leo Martin', email: 'leo@pipeville.io', groups: [], status: <Pill tone="off">Disabled</Pill>, dim: true },
];

export default function Example() {
  return (
    <div className="pv-w-full">
      <Table label="Users" columns="minmax(200px, 2fr) minmax(120px, 1.4fr) 1fr 28px" minWidth={520}>
        <TableHead columns={['User', 'Groups', 'Status', <span key="edit" className="pv-sr-only">Edit</span>]} />
        {ROWS.map((r) => (
          <TableRow key={r.email} dim={r.dim}>
            <TableCell truncate>
              <Identity name={r.name} detail={r.email} />
            </TableCell>
            <ChipList role="cell" empty="—">{r.groups.map((g) => <Chip key={g}>{g}</Chip>)}</ChipList>
            <TableCell>{r.status}</TableCell>
            <TableCell><IconButton label={`Edit ${r.name}`}><IEdit size={14} /></IconButton></TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  );
}
