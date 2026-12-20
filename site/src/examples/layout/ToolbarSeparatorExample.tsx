import { Button, IconButton, Toolbar, ToolbarSeparator, ICopy, IEdit, ITrash } from '@pipeville/ui';

export default function Example() {
  return (
    <Toolbar gap={8}>
      <IconButton label="Edit"><IEdit size={16} /></IconButton>
      <IconButton label="Duplicate"><ICopy size={16} /></IconButton>
      <ToolbarSeparator />
      <Button size="sm" variant="secondary">Render</Button>
      <Button size="sm" variant="secondary">Publish</Button>
      <ToolbarSeparator />
      <IconButton label="Delete"><ITrash size={16} /></IconButton>
    </Toolbar>
  );
}
