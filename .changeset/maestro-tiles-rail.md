---
'@pipeville/ui': minor
---

**Visual change:** none for existing components (new components only)
**Action needed:** none. To drag tiles, install `@dnd-kit/core` and `@dnd-kit/sortable` (optional peer dependencies) and import from `@pipeville/ui/dnd`.

Support for studio apps like Maestro:

- **RailShell, RailItem, RailUserMenu**: a narrow rail of icons with one-word captions and count badges, extras and the account at the bottom; under 768px a bar along the bottom with the first places (`barItems`, default 4) and a More button that opens a sheet with the rest, the account and the extras. `--rail-*` tokens.
- **TileGrid, Tile, TileMosaic, TileSizeSwitch, useTileSize**: a responsive grid of pictures with names, S/M/L sizes remembered per browser, corner slots for a select check, a menu and a status, and `lazy` for grids of hundreds. `--tile-*` tokens.
- **useGridSelection, SelectionBar**: select tiles like files (Ctrl/⌘-click, Shift ranges, a dragged box, long press on touch, Ctrl/⌘ A, Escape). Only the tiles whose state changes re-render while the box is dragged.
- **`@pipeville/ui/dnd`** (new entry): `useTileDrag` reorders tiles within a grid and carries the whole selection; `useDropTarget` and `DropZone` make a rail item, a tab or an area take dropped tiles; `DragArea` holds both.
- **Slider, SliderRow, ControlRow, ChoiceChips, SwatchPicker, ColorWell**: dense controls for an editor's settings panel: a range with a number box (units, percentages), a labelled row with a reset to its default, one-of-a-few chips, colour swatches and the system colour picker.
- **SidePanel, SidePanelLayout, FloatingPanel**: a panel beside the page or over the whole screen (F switches, Escape closes; full screen under 1024px) that narrows the page while open, and a small draggable window with no backdrop.
- Size budgets raised (see scripts/check-size.mjs): JS 87 kB gzipped, package 880 / 220 kB.
- Docs: a "Migrating Maestro" guide with a Maestro theme made with defineTheme.
- Menu `placement="right-end"`. `UILink` takes a `ref` (passed to the app's link component).
- legacy-classes.css leaves out stylesheets with no old class names in them (they only repeated styles.css).
