import { useState } from 'react';
import { Button, SelectionBar, Text, Tile, TileGrid, useGridSelection, IArrowUp, ITrash } from '@pipeville/ui';
import { art, DEMO_SETS } from './art';

export default function Example() {
  const [sets, setSets] = useState(DEMO_SETS);
  const [note, setNote] = useState<string | null>(null);
  const sel = useGridSelection(sets.map((s) => s.id));
  const remove = () => {
    setSets((all) => all.filter((s) => !sel.has(s.id)));
    setNote(`Moved ${sel.count} to the trash.`);
  };
  return (
    <>
      <Text size="sm" tone="muted">Drag a box over the tiles, or Ctrl/⌘-click and Shift-click them.</Text>
      <TileGrid size="s" label="Sets" selection={sel}>
        {sets.map((s) => (
          <Tile key={s.id} id={s.id} title={s.title} href={`#${s.id}`} media={<img src={art(s.seed)} alt="" />} meta={`${s.items} images`} />
        ))}
      </TileGrid>
      <SelectionBar selection={sel} note={note}>
        <Button size="xs" variant="secondary" onClick={() => setNote(`Published ${sel.count}.`)}><IArrowUp size={14} />Publish</Button>
        <Button size="xs" variant="secondary" destructive onClick={remove}><ITrash size={14} />Trash</Button>
      </SelectionBar>
    </>
  );
}
