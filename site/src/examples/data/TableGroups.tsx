import { useState } from 'react';
import { ActionMenu, MenuItem, Pill, RelativeTime, Stack, Table, TableCell, TableGroup, TableHead, TableRow } from '@pipeville/ui';

const PROJECTS = [
  { name: 'Shop', services: [['web', 'Running', 4], ['worker', 'Running', 65]] },
  { name: 'Blog', services: [['site', 'Stopped', 2900]] },
] as const;

export default function Example() {
  const [now] = useState(() => Date.now());
  return (
    <Stack className="pv-w-full">
      <Table label="Services by project" columns="1fr 110px 130px">
        <TableHead columns={['Service', 'Status', 'Deployed']} />
        {PROJECTS.map((p) => (
          <TableGroup key={p.name} label={p.name} meta={p.services.length} collapsible actions={<ActionMenu label={p.name}><MenuItem>Settings</MenuItem></ActionMenu>}>
            {p.services.map(([name, status, minutes]) => (
              <TableRow key={name}>
                <TableCell mono>{name}</TableCell>
                <span role="cell"><Pill tone={status === 'Running' ? 'ok' : 'off'}>{status}</Pill></span>
                <TableCell tone="muted"><RelativeTime at={now - minutes * 60_000} /></TableCell>
              </TableRow>
            ))}
          </TableGroup>
        ))}
      </Table>
    </Stack>
  );
}
