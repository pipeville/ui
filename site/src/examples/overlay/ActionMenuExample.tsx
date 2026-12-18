import { ActionMenu, MenuItem, MenuSeparator, Table, TableCell, TableHead, TableRow, useToast, IEdit, ITrash } from '@pipeville/ui';

export default function Example() {
  const toast = useToast();
  return (
    <div className="pv-w-full pv-max-w-md demo-h-200">
      <Table label="Sites" columns="minmax(0, 1fr) 32px">
        <TableHead columns={['Site', '']} />
        <TableRow onClick={() => toast('Row opened')}>
          <TableCell>pipeville.dev</TableCell>
          <TableCell>
            <ActionMenu label="Actions for pipeville.dev">
              <MenuItem icon={<IEdit size={15} />} onClick={() => toast('Rename')}>Rename</MenuItem>
              <MenuSeparator />
              <MenuItem danger icon={<ITrash size={15} />} onClick={() => toast('Delete')}>Delete</MenuItem>
            </ActionMenu>
          </TableCell>
        </TableRow>
      </Table>
    </div>
  );
}
