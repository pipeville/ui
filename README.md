# Pipeville UI

The design system for Pipeville apps: design tokens (light + dark), app shells, view
headers, buttons and a React UI kit, with two built-in themes: **Porcelain** (the default) and **Dusk**
(`<UIProvider theme={dusk}>`, or `defineTheme({ extends: dusk })` to start your own). Used by the Pipeville suite (szydlovski/pipeville-suite) and PipeBricks.

**Docs and examples:** <https://pipeville.github.io/ui/> · **Changelog:** [CHANGELOG.md](CHANGELOG.md) (also in the package and on the docs site). Every entry says whether it changes the look and whether apps must act.

## Install

```sh
npm install @pipeville/ui
```

Needs React 19. The package ships ESM. `Board` lives at `@pipeville/ui/board` and needs `@dnd-kit/core` installed,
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

Without a `link`, kit links render plain `<a>` (full page loads).

## What's in it

| Area | Exports |
| --- | --- |
| Layout | `Stack`, `Row`, `Spacer`, `Grid`, `Columns`, `Column`, `Toolbar` |
| Text | `Text`, `Heading`, `Meta` · `ContextPill`, `Eyebrow`, `TextDivider`, `Kbd` |
| Shells | `AppShell`, `AppSignIn`, `AppSignedOut`, `AppNotFound`, `useApp`, `useTitle` · `SidebarShell`, `NavItem`, `NavLabel`, `SidebarUserMenu` · `TopBarShell`, `TopBar`, `UserMenu` · `CenteredShell`, `AuthCard` · `UIProvider` |
| View headers | `PageHeader` (crumbs, title, description, actions) · `PageTitle` · `CardHeader` · `SectionHeader` |
| Buttons | `Button` (primary / secondary / danger / ghost / link, `sm`/`xs`, `block`, `busy`) · `ButtonLink` · `IconButton` · `CopyButton` |
| Forms | `Field` (with `control` for other inputs), `Select`, `Textarea`, `SearchInput`, `Fieldset`, `Switch`, `Checkbox`, `SegmentedControl`, `DigitsInput`, `CodeInput` · `Calendar`, `DatePicker`, `DateRangePicker` and date helpers |
| Display | `Card` (+ `CardBody`, `CardRow`), `Identity`, `Pill`, `Chip`, `Avatar`, `IconTile`, `Brand`, `AppBrand` |
| Lists and tables | `Table`, `TableHead`, `TableRow`, `TableLinkRow`, `TableCell` · `KeyValue`, `Panel`, `SettingRow`, `RowTitle`, `PickList`, `OptionButton` |
| Feedback and overlays | `Alert`, `ErrorAlert`, `InlineError`, `Empty`, `LoadError`, `Skeleton`, `Spinner` · `Dialog`, `ConfirmDialog`, `Menu`, `ActionMenu`, `Popover`, `CommandPalette`, `useToast` |
| Data | `Stat`, `StatGrid`, `StatusDot`, chart pieces · `BarChart`, `LineChart`, `AreaChart`, `PieChart` from `@pipeville/ui/charts` · `Board` from `@pipeville/ui/board` (drag and drop columns) |
| Hooks | `useAction` (busy + error for a submit), `useSearch` (text filter), `useHotkey`, `useNow`, `usePopover` |

The docs site has a page for every export. `npm run check:docs` (run by CI) fails when an export has
no page, so a new component needs one before it can be merged.

The CSS classes behind the components (`.pv-card`, `.pv-row`, `.pv-kv`, `.pv-tr`, `.pv-chip`, `.pv-seg`, `.pv-panel`, …)
are public too, for markup no component covers. Every class starts with `pv-`; markup still on the old
unprefixed names can import `@pipeville/ui/legacy-classes.css` after styles.css for now (deprecated). Prefer the components: a view should need neither
inline styles nor raw class names for layout and text.

## Develop

```sh
npm install
npm run build        # dist/ (ESM + .d.ts) and dist/styles
npm run dev          # rebuild on change (tsc --watch), for an app linked to this clone
npm run site:dev     # the docs site against src/, http://localhost:5173/
npm run typecheck && npm run lint && npm run test:coverage && npm run check:docs   # what CI runs on every PR
```

Checks come in a fast tier (every PR) and a heavy, browser-based tier (labelled PRs, releases, weekly):
see [TESTING.md](TESTING.md).

### Working on the kit and an app at once

Point the app at this clone instead of npm, without committing it. In a pnpm app (pipeville-suite):

```sh
pnpm add @pipeville/ui@link:../ui            # undo with: git checkout package.json pnpm-lock.yaml && pnpm install
```

Run `npm run dev` here so the app sees changes as you make them.

### Releasing

Each PR that changes the package adds a changeset (`npm run changeset`). Merging to `main` keeps a
"Release" PR open with the next version and the changelog; merging that PR publishes to npm through
[`.github/workflows/release.yml`](.github/workflows/release.yml) (npm trusted publishing, no token).
Apps pick the new version up through Dependabot.

### Docs site

[`site/`](site) is the landing page and component docs, published to GitHub Pages on every push to
`main`. It builds against `src/` directly, so it always shows the current kit. Every example is a real
module in `site/src/examples/` and the docs show its exact source; the full views in
`site/src/views/` are pages from Pipeville ID rebuilt with mock data.

### History

The kit started here, lived in the suite monorepo (`packages/ui`) from December 2026, and came back
with that history intact (the last standalone release is 616fb51, "Release 0.2.0").
