# Pipeville UI

The design system for Pipeville apps: design tokens (light + dark), app shells, view
headers, buttons and a React UI kit, with two built-in themes: **Porcelain** (the default) and **Dusk**
(`<UIProvider theme={dusk}>`, or `defineTheme({ extends: dusk })` to start your own). Used by the Pipeville suite (szydlovski/pipeville-suite) and PipeBricks.

**Docs and examples:** <https://pipeville.github.io/ui/> · **Changelog:** [CHANGELOG.md](CHANGELOG.md) (also in the package and on the docs site). Every entry says whether it changes the look and whether apps must act.

## Install

```sh
npm install @pipeville/ui
```

Needs React 19. The package ships ESM. `Board` lives at `@pipeville/ui/board` and needs `@dnd-kit/core` installed, tile drag and drop lives at `@pipeville/ui/dnd` and needs `@dnd-kit/core` and `@dnd-kit/sortable`,
and the charts live at `@pipeville/ui/charts` and need `recharts` (both optional peer dependencies), so apps without
a board or charts don't install them.

## Use it

```tsx
// main.tsx
import '@pipeville/ui/fonts.css';   // Inter + IBM Plex Mono (optional if the app ships its own)
import '@pipeville/ui/styles.css';  // tokens, base, components, shells
import { applyColorScheme, getColorScheme } from '@pipeville/ui';
applyColorScheme(getColorScheme());

// App.tsx: hand the kit your router's link and error formatter. Includes the toast host.
<UIProvider link={Link} errorMessage={errorMessage}>…</UIProvider>
```

For an app in another language, add `locale` (dates and numbers) and `messages` (the kit's own words). Polish is in
`@pipeville/ui/locales`: `<UIProvider locale="pl" messages={pl}>`.

Without a `link`, kit links render plain `<a>` (full page loads).

`styles.css` has every component's styles. To ship less, import `@pipeville/ui/core.css` instead, plus
`@pipeville/ui/data.css` (charts, bars, meters, heatmap, timeline, JSON view, filter bar) and
`@pipeville/ui/workspace.css` (rail shell, tiles and selection, sortable lists, board, sliders and swatches, side and floating panels)
only when the app uses those. The cascade is the same with any of them, in any order. See Getting started for the full list.

## What's in it

| Area | Exports |
| --- | --- |
| Layout | `Stack`, `Row`, `Spacer`, `Grid`, `Columns`, `Column`, `Toolbar` |
| Text | `Text`, `Heading`, `Meta` · `ContextPill`, `Eyebrow`, `TextDivider`, `Kbd` |
| Shells | `AppShell`, `AppSignIn`, `AppSignedOut`, `AppNotFound`, `useApp`, `useTitle` · `SidebarShell`, `NavItem`, `NavLabel`, `SidebarUserMenu` · `RailShell`, `RailItem`, `RailUserMenu` · `TopBarShell`, `TopBar`, `UserMenu` · `CenteredShell`, `AuthCard` · `UIProvider` |
| View headers | `PageHeader` (crumbs, title, description, actions) · `PageTitle` · `CardHeader` · `SectionHeader` |
| Buttons | `Button` (primary / secondary / danger / ghost / link, `sm`/`xs`, `block`, `busy`) · `ButtonLink` · `IconButton` · `CopyButton` |
| Forms | `Field` (with `control` for other inputs), `SelectField`, `TextareaField`, `FormGrid`, `Combobox`, `DateInput`, `NumberInput`, `PeriodPicker`, `FileButton`, `FileDrop`, `Select`, `Textarea`, `SearchInput`, `Fieldset`, `Switch`, `Checkbox`, `SegmentedControl`, `DigitsInput`, `CodeInput` · `Calendar`, `DatePicker`, `DateRangePicker` and date helpers |
| Display | `Card` (+ `CardBody`, `CardRow`), `Identity`, `Pill`, `Chip`, `Avatar`, `IconTile`, `Brand`, `AppBrand` |
| Lists and tables | `Table`, `TableHead`, `TableRow`, `TableLinkRow`, `TableCell`, `TableSelectAll`, `TableSelectCell` · `KeyValue`, `Panel`, `SettingRow`, `RowTitle`, `PickList`, `OptionButton` |
| Feedback and overlays | `Alert`, `ErrorAlert`, `InlineError`, `Empty`, `LoadError`, `Skeleton`, `Spinner` · `Dialog`, `ConfirmDialog`, `Drawer`, `InfoHint`, `Menu`, `ActionMenu`, `Popover`, `CommandPalette`, `useToast` |
| Data | `Stat`, `StatGrid`, `StatusDot`, `Stepper`, chart pieces · `BarChart`, `LineChart`, `AreaChart`, `PieChart` from `@pipeville/ui/charts` · `Board` from `@pipeville/ui/board` (drag and drop columns) |
| Tiles | `TileGrid`, `Tile`, `TileMosaic`, `TileSizeSwitch`, `useTileSize` · `useGridSelection`, `SelectionBar` · `DragArea`, `useTileDrag`, `useDropTarget`, `DropZone` from `@pipeville/ui/dnd` |
| Hooks | `useAction` (busy + error for a submit), `useSearch` (text filter), `useHotkey`, `useNow`, `usePopover` |

The docs site has a page for every export. `npm run check:docs` (run by CI) fails when an export has
no page, so a new component needs one before it can be merged.

The CSS classes behind the components (`.pv-card`, `.pv-row`, `.pv-kv`, `.pv-tr`, `.pv-chip`, `.pv-seg`, `.pv-panel`, …)
are public too, for markup no component covers. Prefer the components: a view should need neither
inline styles nor raw class names for layout and text. Every class starts with `pv-`. Markup still on the
unprefixed names from before 0.15 can import `@pipeville/ui/legacy-classes.css` after `styles.css` while it
migrates (deprecated; the renamed classes are listed in `scripts/legacy-classes.json`).

Apps outside the Pipeville suite set their own name and logo with UIProvider `brand`, their app list with
`apps`, and their sign-in service with `identity` (default: Pipeville ID).

## Develop

```sh
npm install
npm run build        # dist/ (ESM + .d.ts) and dist/styles
npm run dev          # rebuild on change (tsc --watch), for an app linked to this clone
npm run site:dev     # the docs site against src/, http://localhost:5173/
npm run format       # Prettier + stylelint --fix on the CSS
npm run typecheck && npm run lint && npm run test:coverage && npm run check:docs   # the quick part of CI
npm run build && npm run check:package && npm run site:build                       # the rest of it
```

Checks come in a fast tier (every PR) and a heavy, browser-based tier (labelled PRs, releases, weekly):
see [TESTING.md](TESTING.md).

### Working on the kit and an app at once

Point the app at this clone instead of npm, without committing it:

```sh
npm install ../ui                            # an npm app; undo with: git checkout package.json package-lock.json && npm install
pnpm add @pipeville/ui@link:../ui            # a pnpm app (pipeville-suite); undo with: git checkout package.json pnpm-lock.yaml && pnpm install
```

Run `npm run dev` here so the app sees changes as you make them.

### Conventions

- **Components take their root element's props.** Type them `Own & RootProps<'div', Own>` (`src/internal/props.ts`),
  merge `className` with `cx`, spread the rest and pass `ref` on the root. Where the root isn't the obvious
  element (a label around an input), the doc comment says where props go. `test/root-props.test.tsx` checks every leaf.
- **One floating-panel system:** Base UI (Popover, Menu, Dialog, Tooltip). Don't hand-roll portals or positioning.
- **CSS:** one file per component group in `src/styles/components/` or `shells/`, imported in cascade order
  by `components.css`/`shells.css`, all inside `@layer pipeville` so any app rule wins. Classes start with `pv-`.
  Sizes and colours go through tokens (`var(--card-radius, var(--r-md))`); `npm run gen:tokens` rebuilds the
  token reference, and `check:docs` fails when it is stale.
- **Logic in hooks:** generic ones in `src/hooks.ts` and `src/filters.ts`; localStorage through `src/internal/storage.ts`.
- **Every export has a docs page** and a real example module (`site/src/examples/`), axe-checked in tests.
- **Changesets** start with the Visual change / Action needed lines ([.changeset/README.md](.changeset/README.md)).

### Releasing

Each PR that changes the package adds a changeset (`npm run changeset`). Merging to `main` keeps a
"Release" PR open with the next version and the changelog; merging that PR publishes to npm through
[`.github/workflows/release.yml`](.github/workflows/release.yml) (npm trusted publishing, no token).
Apps pick the new version up through Dependabot. Run the heavy checks on the Release PR's branch before merging
it (see [TESTING.md](TESTING.md)).

### Docs site

[`site/`](site) is the landing page and component docs, published to GitHub Pages on every push to
`main`. It builds against `src/` directly, so it always shows the current kit. Every example is a real
module in `site/src/examples/` and the docs show its exact source; the full views in
`site/src/views/` are pages from Pipeville ID rebuilt with mock data.

### History

The kit started as a standalone repo, lived in the suite monorepo (`packages/ui`) from December 2026, came
back with that history intact (the last standalone release before that is 616fb51, "Release 0.2.0"), and moved to
[github.com/pipeville/ui](https://github.com/pipeville/ui) in December 2026.
