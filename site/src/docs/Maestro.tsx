import type { ReactNode } from 'react';
import { Pill, Tile, TileGrid, TileMosaic, ThemeScope, useGridSelection, SelectionBar, Button, ITrash } from '@pipeville/ui';
import { Code } from './Code';
import { md } from './md';
import { Link } from '../router';
import { maestro } from './maestroTheme';
import themeSrc from './maestroTheme.ts?raw';
import { art, DEMO_SETS } from '../examples/tiles/art';

// Moving the Maestro studios from @maestro/ui's kit to @pipeville/ui. What moves, what stays, in what order.

const INSTALL = `pnpm add @pipeville/ui @dnd-kit/core @dnd-kit/sortable --filter @maestro/ui`;

const CSS = `/* apps/canvas-web/src/index.css */
/* Tailwind's layers around the kit's: utilities still win over kit styles while both are in use. */
@layer theme, base, pipeville, components, utilities;
@import "tailwindcss";
@import "@maestro/ui/theme.css";
@import "@pipeville/ui/styles.css";`;

const PROVIDER = `// @maestro/ui/src/shell/start.tsx
import { Link as RouterLink } from 'react-router';
import { UIProvider, type LinkComponent } from '@pipeville/ui';
import { maestro } from '../theme.ts';

// The kit draws links as <Link href>; react-router's Link wants \`to\`.
const Link: LinkComponent = ({ href, ...rest }) => <RouterLink to={href} {...rest} />;

export function startApp(app: MarkId, root: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <UIProvider theme={maestro} link={Link} errorMessage={(e) => (e instanceof Error ? e.message : String(e))}>
          {root}
        </UIProvider>
      </BrowserRouter>
    </QueryClientProvider>,
  );
}`;

const SHELL = `// @maestro/ui/src/shell/AppShell.tsx: same props as today, drawn by the kit
import { NavLink, Outlet, useLocation } from 'react-router';
import { RailItem, RailShell } from '@pipeville/ui';

export function AppShell({ app, name, nav, top, status, extras, user, scope, children }: AppShellProps) {
  const path = useLocation().pathname;
  const lit = (n: NavItem) => (n.match ? n.match(path) : n.to === '/' ? path === '/' : path.startsWith(n.to));
  return (
    <RailShell
      brand={<HomeMark id={app} name={\`Maestro \${name}\`} />}
      top={top}
      nav={nav.map((n) => (
        <RailItem key={n.to} href={n.to} icon={<Icon name={n.icon} size={20} />} active={lit(n)} badge={n.badge}>{n.label}</RailItem>
      ))}
      extras={<>
        {scope && user && <ScopeButton />}
        {status}
        {extras?.map((x) => <RailItem key={x.to} href={x.to} icon={<Icon name={x.icon} size={18} />} iconOnly>{x.label}</RailItem>)}
      </>}
      footer={user && <UserMenu user={user} />}
    >
      <Suspense fallback={<PageLoading />}>{children ?? <Outlet />}</Suspense>
    </RailShell>
  );
}`;

const GRID_BEFORE = `// Canvas today
const sel = useGridSelection(sets.map((s) => s.id));
<div {...sel.gridProps} className={\`relative grid select-none \${SIZES[size]}\`}>
  <MarqueeBox box={sel.marqueeBox} />
  {sets.map((s) => (
    <Link to={\`/s/\${s.slug}\`} data-select-id={s.id} onClick={sel.tileClick(s.id)} className={\`group \${selectTile(sel.isOn(s.id))}\`}>
      <SelectCircle on={sel.isOn(s.id)} selecting={sel.selecting} onToggle={(r) => sel.toggle(s.id, r)} />
      {!sel.selecting && <SetTileMenu s={s} />}
      {s.cover ? <img src={…} className="aspect-square …" /> : <Mosaic ids={s.thumbs} />}
      <span className="truncate text-body font-medium">{s.title}</span>
    </Link>
  ))}
</div>
<SelectionBar sel={sel} error={err}>…</SelectionBar>`;

const GRID_AFTER = `// Canvas on the kit
import { SelectionBar, Tile, TileGrid, TileMosaic, useGridSelection, useTileSize } from '@pipeville/ui';
import { useTileDrag } from '@pipeville/ui/dnd';

const [size] = useTileSize('maestro.setgrid.size');
const sel = useGridSelection(sets.map((s) => s.id));
const drag = useTileDrag({ ids: sets.map((s) => s.id), type: 'set', selection: sel, label: (id) => byId[id].title, labelMany: (n) => \`\${n} sets\` });

<TileGrid size={size} label="Sets" selection={sel} drag={drag} lazy>
  {sets.map((s) => (
    <Tile key={s.id} id={s.id} title={s.title} href={\`/s/\${s.slug}\`}
      media={s.cover ? <img src={s.coverThumb} alt="" loading="lazy" /> : <TileMosaic images={s.thumbs.map(thumbUrl)} />}
      badges={<SetReviewMark s={s} />}
      status={s.coverJob && <CoverJobChip job={s.coverJob} />}
      menu={<SetTileMenu s={s} />} />
  ))}
</TileGrid>
<SelectionBar selection={sel} error={err?.message}>…</SelectionBar>`;

const TRASH = `// The rail's Trash takes sets dropped on it. DragArea goes around the shell (in Layout), so a grid on any
// page and the rail share it.
function TrashItem() {
  const trash = useMutation({ mutationFn: (ids: string[]) => post('/sets/trash', { ids }) });
  const drop = useDropTarget({ id: 'trash', label: 'Trash', accepts: (p) => p.type === 'set', onDrop: (p) => trash.mutateAsync(p.ids) });
  return <RailItem {...drop} href="/trash" icon={<Icon name="trash" size={20} />}>Trash</RailItem>;
}`;

type Map3 = [string, string, string];

const KIT: Map3[] = [
  ['AppShell (sidebar, phone bar)', 'RailShell, RailItem, RailUserMenu', 'Keep `AppShell` in @maestro/ui as a thin wrapper (above) so the studios don’t change. `NavItem.match` becomes RailItem `active`; `badge` stays `badge`.'],
  ['UserMenu', 'RailUserMenu (+ MenuItem, MenuSeparator)', 'Keep the photo avatar: pass your own trigger by wrapping `Menu` if the initials avatar is not enough.'],
  ['Button, IconButton', 'Button, IconButton', 'variant `ghost` and `danger` exist; `icon="x"` becomes an icon child: `<Button><IX size={14} />Clear</Button>`.'],
  ['ActionButton', 'Button `busy` + useAction', 'useAction gives busy and error for an async click.'],
  ['Icon (by name)', 'Keep it', 'Every kit slot takes a ReactNode, so `<Icon name="wand" size={20} />` works in RailItem, Button and MenuItem. The kit’s own I* icons cover the common ones.'],
  ['Input, TextInput, Field, FormField, Label', 'Field, Input', '`Field` is label, control, hint and error in one; `control` takes any other input.'],
  ['SelectInput, Select', 'Select', ''],
  ['TextArea, TextAreaInput', 'Textarea', ''],
  ['Checkbox, Toggle', 'Checkbox, Switch', ''],
  ['Segmented, Tabs', 'SegmentedControl', '`kind="tabs"` for switching a view (with `count`), `kind="radio"` for a form value. Tabs that are links: TabNav.'],
  ['SearchInput', 'SearchInput', ''],
  ['Modal, PromptModal', 'Dialog, ConfirmDialog', 'PromptModal = Dialog + a Field.'],
  ['Menu (items array), MenuRadio', 'Menu, MenuItem, ActionMenu', 'Items are children instead of an array. A tile’s ⋯ menu is `ActionMenu`.'],
  ['Chip', 'Chip, Pill', 'Pill for a status (`tone` ok, warn, bad, info), Chip for a tag.'],
  ['Notice, ErrorNotice', 'Alert, ErrorAlert', ''],
  ['Spinner, PageLoading', 'Spinner, Loading, FullPageLoader', ''],
  ['Empty', 'Empty', ''],
  ['Progress', 'Meter', ''],
  ['Card, Section, SectionHead', 'Card, SectionHeader', ''],
  ['TopBar (page bar)', 'PageHeader', 'title, description, actions, breadcrumbs.'],
  ['Stat, Table', 'Stat, StatGrid, Table', ''],
  ['Panel, PanelSection, Disclosure', 'Panel, Disclosure', ''],
  ['selectTile, SelectCircle', 'Tile (built in)', 'The ring, tint and check are the Tile’s own; colours are --tile-selected-* tokens.'],
  ['toast(), Toaster, useErrorToast', 'useToast', 'UIProvider hosts the toasts. `toast` is a hook result, not a global: call useToast() in the component.'],
  ['Slider, SliderRow', 'Slider, SliderRow', 'Same props: value, onChange, min, max, step, pct, unit, and def for the reset. A hint shows on the dotted label.'],
  ['Row (label | control)', 'ControlRow', 'Lines up with SliderRow.'],
  ['ChoiceChips', 'ChoiceChips', 'Clicking the chosen chip still clears it (`clearable`, on by default). Add `label` for the group’s name.'],
  ['Swatches', 'SwatchPicker', '`none` for the transparent swatch; the custom well is on by default (`custom`).'],
  ['ColorPick', 'ColorWell', '`onPick` once the system picker closes, `onInput` while dragging in it, as before.'],
  ['SidePanel (side / full, F and Esc)', 'SidePanel + SidePanelLayout', 'Same modes and keys. Put the grid in SidePanelLayout with the panel in `panel`: the page narrows by itself instead of each page adding margin.'],
  ['FloatPanel', 'FloatingPanel', 'No backdrop, dragged by its title, Esc closes.'],
  ['useKeys', 'useHotkey', 'Plain keys are ignored while typing, as before.'],
  ['useDismiss', 'built into Menu, Popover, Dialog', ''],
];

const CANVAS: Map3[] = [
  ['useGridSelection (selection.tsx)', 'useGridSelection', '`sel.sel` → `selected`; `ids`, `toggle`, `clear`, `selectAll`, `allSelected`, `selecting` keep their names. `isOn`, `tileClick`, `gridProps` and `marqueeBox` are gone: TileGrid and Tile do that.'],
  ['useMarquee', 'built into useGridSelection', 'Same rules: Shift adds, Ctrl/⌘ flips, Escape cancels, edge scrolling, long press on touch. Tiles re-render only when their own state changes.'],
  ['MarqueeBox', 'TileGrid `selection`', ''],
  ['SelectionBar', 'SelectionBar', '`sel` → `selection`; `error` takes text: `error={err?.message}`.'],
  ['SIZES, useTileSize, the S/M/L Segmented', 'TileGrid `size`, useTileSize, TileSizeSwitch', 'Columns now come from the space the grid has, not from screen breakpoints, so a grid beside a side panel gets fewer columns by itself. Tune with --tile-min-s/m/l.'],
  ['SetTileCard, LineBoard tiles', 'Tile', 'media, title, meta, badges, status (bottom-right), menu (top-right).'],
  ['Mosaic', 'TileMosaic', 'Takes image URLs.'],
  ['LazyGroup, TILE_BODY content-visibility', 'TileGrid `lazy`', 'Keep LazyGroup for groups of thousands: lazy skips painting, not building.'],
  ['LayersList (native drag to reorder)', 'useTileDrag `onReorder`', 'For a list rather than a grid, keep it for now.'],
];

const STAYS: Map3[] = [
  ['SessionGate, LiveUpdates, scope (Mine / Everyone), OwnerPicker, OwnerBadge', 'Maestro', 'Maestro’s own behaviour: rebuild their insides on kit components as you touch them.'],
  ['SendToHub, HubChip, RenderStatus', 'Maestro', 'Same.'],
  ['HomeMark, BrandLogo, Avatar (photo)', 'Maestro', 'Pass them into the kit’s slots (RailShell brand, Tile media).'],
  ['ago, bytes, num, useWide, useFillHeight', 'Maestro', 'Small helpers.'],
];

function MapTable({ head, rows }: { head: [string, string]; rows: Map3[] }) {
  return (
    <div className="sb-props">
      <div className="pv-table-wrap" tabIndex={0} role="region" aria-label={`${head[0]} to ${head[1]}`}>
        <table>
          <thead><tr><th>{head[0]}</th><th>{head[1]}</th><th>Notes</th></tr></thead>
          <tbody>
            {rows.map(([a, b, note]) => (
              <tr key={a}><td className="pv-mono">{a}</td><td><code>{b}</code></td><td>{md(note)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="sb-section"><h2 className="sb-h2">{title}</h2>{children}</section>;
}

function Preview() {
  const sets = DEMO_SETS.slice(0, 6);
  const sel = useGridSelection(sets.map((s) => s.id), { keys: false });
  return (
    <ThemeScope theme={maestro} className="sb-maestro-preview">
      <TileGrid size="s" label="Sets" selection={sel}>
        {sets.map((s) => (
          <Tile key={s.id} id={s.id} title={s.title} href={`#${s.id}`}
            media={s.seed === 3 ? <TileMosaic images={[art(3), art(4), art(5), art(6)]} /> : <img src={art(s.seed)} alt="" />}
            meta={`${s.items} images`} badges={s.status === 'live' && <Pill tone="ok">Hub v2</Pill>} />
        ))}
      </TileGrid>
      <SelectionBar selection={sel}><Button size="xs" variant="secondary" destructive><ITrash size={14} />Trash</Button></SelectionBar>
    </ThemeScope>
  );
}

export function MaestroPage() {
  return (
    <>
      <Section title="What changes">
        <p className="sb-p">The studios keep their routes, data and Maestro-only pieces (sign-in, live updates, Send to Hub). What moves to the kit is the frame and the building blocks: the rail, buttons, forms, menus, dialogs, toasts, and the tile grids with their selection and drag and drop. @maestro/ui stays as the place for Maestro’s own theme and shell, built on the kit.</p>
        <p className="sb-p">Move one studio at a time, Canvas first: the kit and Tailwind work side by side, so a page can move while the next one still uses the old kit.</p>
      </Section>
      <Section title="1. Install">
        <Code code={INSTALL} />
        <p className="sb-p">The two @dnd-kit packages are only needed for <code>@pipeville/ui/dnd</code> (dragging tiles).</p>
      </Section>
      <Section title="2. Styles">
        <Code code={CSS} />
        <p className="sb-p">The kit’s CSS lives in <code>@layer pipeville</code>. Naming the layer order before the imports puts it between Tailwind’s base and its utilities, so Tailwind classes on not-yet-moved markup still win. Load Inter and JetBrains Mono as Maestro does today, or import <code>@pipeville/ui/fonts.css</code> for Inter and IBM Plex Mono.</p>
      </Section>
      <Section title="3. The Maestro theme">
        <p className="sb-p">Maestro’s look as a theme: near-black, a white accent and blue for selection, always dark. It sets base tokens and the tile, rail, marquee and drop tokens, so nothing needs CSS of its own. See <Link href="/docs/theming">Theming</Link> for what else can be set.</p>
        <Code code={themeSrc} />
        <Preview />
      </Section>
      <Section title="4. UIProvider">
        <Code code={PROVIDER} />
      </Section>
      <Section title="5. The shell">
        <p className="sb-p">RailShell is the same frame as Maestro’s AppShell: a 76px rail with captioned icons and badges, extras and the account at the bottom. On phones it becomes a bottom bar with the first four places and More, which opens a sheet with the account, the other places and the extras (Maestro’s bar squeezed all eight in). `barItems` sets how many fit. Keep Maestro’s <code>AppShell</code> props and draw it with the kit, so no studio changes:</p>
        <Code code={SHELL} />
        <p className="sb-p">See <Link href="/docs/rail-shell">RailShell</Link> for a live studio.</p>
      </Section>
      <Section title="6. Tile grids">
        <p className="sb-p">Canvas’s selection hook, marquee and tiles are now the kit’s <Link href="/docs/tile-grid">TileGrid</Link>, <Link href="/docs/grid-selection">useGridSelection</Link> and <Link href="/docs/tile-dnd">drag and drop</Link>, with the same behaviour. A grid goes from this:</p>
        <Code code={GRID_BEFORE} />
        <p className="sb-p">to this:</p>
        <Code code={GRID_AFTER} />
        <p className="sb-p">Dropping on other places is new. Wrap the shell in <code>DragArea</code> in Maestro’s Layout, then make any rail item or tab a target:</p>
        <Code code={TRASH} />
      </Section>
      <Section title="What maps to what">
        <h3 className="sb-h3">@maestro/ui</h3>
        <MapTable head={['@maestro/ui', '@pipeville/ui']} rows={KIT} />
        <h3 className="sb-h3">Canvas’s grid code</h3>
        <MapTable head={['canvas-web', '@pipeville/ui']} rows={CANVAS} />
        <h3 className="sb-h3">Stays in Maestro</h3>
        <MapTable head={['@maestro/ui', 'Lives in']} rows={STAYS} />
      </Section>
      <Section title="Checklist per studio">
        <ol className="sb-p">
          <li>Import the kit’s styles and set the layer order (step 2).</li>
          <li>Pages: swap @maestro/ui components for kit ones from the table, one page at a time. Drop Tailwind classes for layout as you go: Stack, Row, Grid, Toolbar and PageHeader replace them.</li>
          <li>Grids: TileGrid, useGridSelection and SelectionBar; add useTileDrag where moving tiles helps.</li>
          <li>When no page imports a moved @maestro/ui component, delete it from @maestro/ui.</li>
        </ol>
      </Section>
    </>
  );
}
