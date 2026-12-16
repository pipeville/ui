import { AppBrand, AppTile, Row, type PipevilleApp } from '@pipeville/ui';

// An app outside the suite: its own mark and colour, its company under the name. In an app, pass the same
// fields to UIProvider `brand` and AppShell, the sign-in screens and the tab title use them.
const mark = (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 18 12 5l8 13z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>
);
const summit: PipevilleApp = { id: 'summit', name: 'Summit', tag: 'summit', description: 'Trip planning', url: '/', Icon: () => null, mark, color: '#B45309', suite: 'Northwind' };
const solo: PipevilleApp = { ...summit, id: 'solo', name: 'Summit', suite: null, color: '#0F766E' };

export default function Example() {
  return (
    <Row gap={32} wrap>
      <AppBrand app={summit} href="/docs/brand" />
      <AppBrand app={solo} />
      <AppTile app={summit} box="md" size={20} />
    </Row>
  );
}
