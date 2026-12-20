import { useState } from 'react';
import { Button, KeyValue, PageBar, SidePanel, SidePanelLayout, Stack, Tile, TileGrid, TileMosaic, type SidePanelMode } from '@pipeville/ui';
import { art, DEMO_SETS } from '../tiles/art';

// Click a tile: its details open beside the grid, which narrows to make room. F switches to full screen, Esc closes.
export default function Example() {
  const [openId, setOpenId] = useState<string | null>('set-3');
  const [mode, setMode] = useState<SidePanelMode>('side');
  const open = DEMO_SETS.find((s) => s.id === openId);
  return (
    <SidePanelLayout
      panel={open && (
        <SidePanel title={open.title} mode={mode} onModeChange={setMode} onClose={() => setOpenId(null)}
          footer={<><Button variant="secondary" onClick={() => setOpenId(null)}>Close</Button><Button>Render</Button></>}>
          <Stack gap={12}>
            <TileMosaic images={[0, 1, 2, 3].map((i) => art(open.seed + i))} />
            <KeyValue label="Images">{open.items}</KeyValue>
            <KeyValue label="Status">{open.status}</KeyValue>
          </Stack>
        </SidePanel>
      )}
    >
      <PageBar crumbs={[{ label: 'Studio', href: '#studio' }]} title="Sets" meta={`${DEMO_SETS.length} sets`}
        actions={<><Button variant="secondary" size="sm">Import</Button><Button variant="secondary" size="sm">Export</Button><Button size="sm">New set</Button></>} />
      <TileGrid size="s" label="Sets">
        {DEMO_SETS.map((s) => (
          <Tile key={s.id} id={s.id} title={s.title} selectable={false} selected={s.id === openId} onClick={() => setOpenId(s.id)}
            media={<img src={art(s.seed)} alt="" />} meta={`${s.items} images`} />
        ))}
      </TileGrid>
    </SidePanelLayout>
  );
}
