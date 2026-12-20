import { useState } from 'react';
import {
  ActionMenu, AppLogo, Button, MenuItem, MenuSeparator, MenuThemeSwitch, PageBar, RailItem, RailShell, RailUserMenu, SelectionBar, Tile, TileGrid, TileSizeSwitch,
  useGridSelection, useTileSize, IBolt, IBook, ICopy, IGrid, IList, ILogout, ISearch, ISettings, ITag, ITrash, IUser,
} from '@pipeville/ui';
import { DragArea, useDropTarget, useTileDrag, type DragPayload } from '@pipeville/ui/dnd';
import { art, DEMO_SETS } from '../tiles/art';

// A studio: the rail, a grid of sets you can select, reorder, and drag onto Trash in the rail.
export default function Example() {
  const [sets, setSets] = useState(DEMO_SETS);
  const [trash, setTrash] = useState<string[]>([]);
  const toTrash = (ids: string[]) => {
    setTrash((t) => [...t, ...ids]);
    setSets((all) => all.filter((s) => !ids.includes(s.id)));
  };
  return (
    // The DragArea holds both the grid and the rail, so tiles can be dropped on a rail item.
    <DragArea>
      <RailShell
        brand={<AppLogo name="Studio" />}
        nav={
          <>
            <RailItem href="#search" icon={<ISearch size={20} />}>Search</RailItem>
            <RailItem href="#prompt" icon={<IBolt size={20} />}>Prompt</RailItem>
            <RailItem href="#workshop" icon={<IGrid size={20} />} active>Workshop</RailItem>
            <RailItem href="#catalog" icon={<ITag size={20} />}>Catalog</RailItem>
            <RailItem href="#library" icon={<IBook size={20} />}>Library</RailItem>
            <RailItem href="#queue" icon={<IList size={20} />} badge={3} badgeLabel={(n) => `${n} rendering`}>Queue</RailItem>
            <TrashItem count={trash.length} onDrop={(p) => toTrash(p.ids)} />
          </>
        }
        extras={<RailItem href="#settings" icon={<ISettings size={18} />} iconOnly>Settings</RailItem>}
        footer={
          <RailUserMenu initials="ML" name="Maya Lindqvist" email="maya@pipeville.io">
            <MenuItem href="#profile" icon={<IUser size={15} />}>Profile</MenuItem>
            <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
            <MenuSeparator />
            <MenuThemeSwitch />
          </RailUserMenu>
        }
      >
        <Workshop sets={sets} setSets={setSets} toTrash={toTrash} />
      </RailShell>
    </DragArea>
  );
}

function TrashItem({ count, onDrop }: { count: number; onDrop: (p: DragPayload) => void }) {
  const drop = useDropTarget({ id: 'trash', label: 'Trash', accepts: (p) => p.type === 'set', onDrop });
  return <RailItem {...drop} href="#trash" icon={<ITrash size={20} />} badge={count} badgeLabel={(n) => `${n} in the trash`}>Trash</RailItem>;
}

function Workshop({ sets, setSets, toTrash }: { sets: typeof DEMO_SETS; setSets: (s: typeof DEMO_SETS) => void; toTrash: (ids: string[]) => void }) {
  const [size, setSize] = useTileSize('docs-rail-tiles', 's');
  const ids = sets.map((s) => s.id);
  const title = (id: string) => sets.find((s) => s.id === id)?.title ?? id;
  const sel = useGridSelection(ids);
  const drag = useTileDrag({
    ids, type: 'set', selection: sel, label: title, labelMany: (n) => `${n} sets`,
    onReorder: (order) => setSets(order.map((id) => sets.find((s) => s.id === id)!)),
  });
  return (
    <>
      <PageBar crumbs={[{ label: 'Studio', href: '#studio' }]} title="Workshop" meta={`${sets.length} sets`}
        actions={<TileSizeSwitch value={size} onChange={setSize} />} />
      <TileGrid size={size} label="Sets" selection={sel} drag={drag}>
        {sets.map((s) => (
          <Tile key={s.id} id={s.id} title={s.title} href={`#${s.id}`} media={<img src={art(s.seed)} alt="" />} meta={`${s.items} images`}
            menu={
              <ActionMenu label={`${s.title} actions`}>
                <MenuItem icon={<ICopy size={15} />}>Duplicate</MenuItem>
                <MenuItem icon={<ITrash size={15} />} danger onClick={() => toTrash([s.id])}>Move to trash</MenuItem>
              </ActionMenu>
            } />
        ))}
      </TileGrid>
      <SelectionBar selection={sel}>
        <Button size="xs" variant="secondary" destructive onClick={() => toTrash(sel.ids)}><ITrash size={14} />Trash</Button>
      </SelectionBar>
    </>
  );
}
