import { useState } from 'react';
import { Button, CommandPalette, ISearch, type PaletteItem } from '@pipeville/ui';

const ITEMS: PaletteItem[] = [
  { href: '/docs/button', label: 'Button', sub: 'Buttons', kind: 'Docs' },
  { href: '/docs/table', label: 'Table', sub: 'Lists & tables', kind: 'Docs' },
  { href: '/docs/command-palette', label: 'CommandPalette', sub: 'Overlays', kind: 'Docs' },
  { href: '/docs/menu', label: 'Menu', sub: 'Overlays', kind: 'Docs' },
  { href: '/views/users', label: 'Users', sub: 'Sidebar shell', kind: 'View' },
];

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}><ISearch size={14} />Open palette</Button>
      {open && <CommandPalette items={ITEMS} onClose={() => setOpen(false)} placeholder="Jump to a page…" />}
    </>
  );
}
