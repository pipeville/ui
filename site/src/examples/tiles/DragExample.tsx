import { useState } from 'react';
import { Pill, Row, Stack, Text, Tile, TileGrid, useGridSelection } from '@pipeville/ui';
import { DragArea, DropZone, useTileDrag } from '@pipeville/ui/dnd';
import { art, DEMO_SETS } from './art';

export default function Example() {
  const [sets, setSets] = useState(DEMO_SETS.slice(0, 8));
  const [archived, setArchived] = useState<string[]>([]);
  const ids = sets.map((s) => s.id);
  const title = (id: string) => sets.find((s) => s.id === id)?.title ?? id;
  const sel = useGridSelection(ids);
  const drag = useTileDrag({
    ids,
    type: 'set',
    selection: sel,
    label: title,
    labelMany: (n) => `${n} sets`,
    // Reordering: the grid shows the new order at once; save it, then update the data.
    onReorder: async (order) => {
      await new Promise((r) => setTimeout(r, 300));
      setSets((all) => order.map((id) => all.find((s) => s.id === id)!));
    },
  });
  return (
    <DragArea>
      <Stack gap={12}>
        <DropZone id="archive" label="Archive" accepts={(p) => p.type === 'set'}
          onDrop={(p) => {
            setArchived((a) => [...a, ...p.ids.map(title)]);
            setSets((all) => all.filter((s) => !p.ids.includes(s.id)));
          }}>
          <Row gap={8} wrap>
            <Text size="sm" weight="medium">Archive</Text>
            {archived.length ? archived.map((t) => <Pill key={t}>{t}</Pill>) : <Text size="sm" tone="muted">Drop sets here.</Text>}
          </Row>
        </DropZone>
        <TileGrid size="s" label="Sets" selection={sel} drag={drag}>
          {sets.map((s) => (
            <Tile key={s.id} id={s.id} title={s.title} href={`#${s.id}`} media={<img src={art(s.seed)} alt="" />} meta={`${s.items} images`} />
          ))}
        </TileGrid>
      </Stack>
    </DragArea>
  );
}
