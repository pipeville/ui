import { ActionMenu, MenuItem, Pill, Spacer, Text, Tile, TileGrid, TileMosaic, TileSizeSwitch, Toolbar, useTileSize, ICopy, ITrash } from '@pipeville/ui';
import { art, DEMO_SETS } from './art';

export default function Example() {
  const [size, setSize] = useTileSize('docs-tiles');
  return (
    <>
      <Toolbar>
        <Text size="sm" tone="muted">{DEMO_SETS.length} sets</Text>
        <Spacer />
        <TileSizeSwitch value={size} onChange={setSize} />
      </Toolbar>
      <TileGrid size={size} label="Sets">
        {DEMO_SETS.slice(0, 8).map((s) => (
          <Tile
            key={s.id}
            id={s.id}
            title={s.title}
            href={`#${s.id}`}
            media={s.seed % 4 === 3 ? <TileMosaic images={[art(s.seed), art(s.seed + 1), art(s.seed + 2)]} /> : <img src={art(s.seed)} alt="" />}
            meta={`${s.items} images`}
            badges={s.status === 'live' && <Pill tone="ok">Live</Pill>}
            status={s.status === 'draft' && <Pill tone="warn" dot>Rendering</Pill>}
            menu={
              <ActionMenu label={`${s.title} actions`}>
                <MenuItem icon={<ICopy size={15} />}>Duplicate</MenuItem>
                <MenuItem icon={<ITrash size={15} />} danger>Move to trash</MenuItem>
              </ActionMenu>
            }
          />
        ))}
      </TileGrid>
    </>
  );
}
