import { Menu, MenuItem, MenuLabel, MenuSeparator, IconButton, ICopy, IEdit, IMore, IX, Row } from '@pipeville/ui';

export default function Example() {
  return (
    <Row justify="end" align="start" className="pv-w-full demo-h-200">
      <Menu label="Row actions" trigger={(open) => (
        <IconButton label="Row actions" aria-haspopup="menu" aria-expanded={open}><IMore size={16} /></IconButton>
      )}>
        <MenuLabel>This row</MenuLabel>
        <MenuItem icon={<IEdit size={15} />} onClick={() => {}}>Edit</MenuItem>
        <MenuItem icon={<ICopy size={15} />} onClick={() => {}}>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<IX size={15} />} onClick={() => {}}>Remove</MenuItem>
      </Menu>
    </Row>
  );
}
