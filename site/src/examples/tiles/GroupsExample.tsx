import { ActionMenu, Button, MenuItem, SelectionBar, Text, Tile, TileGrid, TileGroup, useGridSelection, ICopy, ITrash } from '@pipeville/ui';
import { art, DEMO_SETS } from './art';

const GROUPS = [
  { status: 'draft', label: 'Drafts' },
  { status: 'ready', label: 'Ready' },
  { status: 'live', label: 'Live' },
] as const;

// Sets grouped by status in one grid, so one selection (Shift ranges, the dragged box, Ctrl/⌘ A) spans every group.
export default function Example() {
  const groups = GROUPS.map((g) => ({ ...g, sets: DEMO_SETS.filter((s) => s.status === g.status) }));
  const sel = useGridSelection(groups.flatMap((g) => g.sets.map((s) => s.id)));
  return (
    <>
      <Text size="sm" tone="muted">Drag a box across two groups, or Shift-click from a draft to a live set.</Text>
      <TileGrid size="s" label="Sets" selection={sel}>
        {groups.map((g) => (
          <TileGroup key={g.status} label={g.label} meta={`${g.sets.length} sets`}
            actions={<Button size="xs" variant="ghost" onClick={() => sel.select(g.sets.map((s) => s.id))}>Select group</Button>}>
            {g.sets.map((s) => (
              <Tile key={s.id} id={s.id} title={s.title} href={`#${s.id}`} media={<img src={art(s.seed)} alt="" />} meta={`${s.items} images`}
                menu={
                  <ActionMenu label={`${s.title} actions`}>
                    <MenuItem icon={<ICopy size={15} />}>Duplicate</MenuItem>
                    <MenuItem icon={<ITrash size={15} />} danger>Move to trash</MenuItem>
                  </ActionMenu>
                } />
            ))}
          </TileGroup>
        ))}
      </TileGrid>
      <SelectionBar selection={sel} />
    </>
  );
}
