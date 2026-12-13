# Pipeville UI

The Porcelain design system for Pipeville apps: design tokens (light + dark), app shells, view
headers, buttons and a basic React UI kit. Extracted from Pipeville ID.

**Docs and examples:** <https://docs.pipeville.dev/ui/>

## Install

```sh
npm install @pipeville/ui
```

Needs React 18 or 19. The package ships ESM with extensionless relative imports, so use it through a
bundler (e.g. Vite).

## Use it

```tsx
// main.tsx
import '@pipeville/ui/fonts.css';   // Inter + IBM Plex Mono (optional if the app ships its own)
import '@pipeville/ui/styles.css';  // tokens, base, components, shells
import { applyTheme, getTheme } from '@pipeville/ui';
applyTheme(getTheme());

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
| Forms | `Field` (with `control` for other inputs), `Select`, `Textarea`, `SearchInput`, `Fieldset`, `Switch`, `Checkbox`, `SegmentedControl`, `DigitsInput`, `CodeInput` |
| Display | `Card` (+ `CardBody`, `CardRow`), `Identity`, `Pill`, `Chip`, `Avatar`, `IconTile`, `Brand`, `AppBrand` |
| Lists and tables | `Table`, `TableHead`, `TableRow`, `TableLinkRow`, `TableCell` · `KeyValue`, `Panel`, `SettingRow`, `RowTitle`, `PickList`, `OptionButton` |
| Feedback and overlays | `Alert`, `ErrorAlert`, `InlineError`, `Empty`, `LoadError`, `Skeleton`, `Spinner` · `Dialog`, `ConfirmDialog`, `Menu`, `ActionMenu`, `Popover`, `CommandPalette`, `useToast` |
| Data | `Stat`, `StatGrid`, `StatusDot`, chart pieces |
| Hooks | `useAction` (busy + error for a submit), `useSearch` (text filter), `useHotkey`, `useNow`, `usePopover` |

The docs site has a page for every export. `pnpm check:ui-docs` (run by CI and the pre-commit hook)
fails when an export has no page, so a new component needs one before it can be committed.

The CSS classes behind the components (`.card`, `.row`, `.kv`, `.tr`, `.chip`, `.seg`, `.panel`, …)
are public too, for markup no component covers. Prefer the components: a view should need neither
inline styles nor raw class names for layout and text.

## Develop

```sh
npm install
npm run build     # dist/ (ESM + .d.ts) and dist/styles
npm run dev       # rebuild on change (tsc --watch)
```

### Publishing

Every release (the `dev` to `main` merge) that changes `packages/ui` publishes the kit to npm, from
[`.github/workflows/ui-publish.yml`](../../.github/workflows/ui-publish.yml). Without a change to
`version` here it publishes npm's latest version plus one patch; to release a minor or major, set
the new `version` in this `package.json`.

### Docs site

The landing page and component docs live in the suite's docs app, at
[`apps/docs/ui`](../../apps/docs/ui), served at <https://docs.pipeville.dev/ui/>. They build against this
package's `src/` directly, so they always show the current kit. Every example is a real module in
`apps/docs/ui/src/examples/` and the docs show its exact source; the full views in
`apps/docs/ui/src/views/` are pages from Pipeville ID rebuilt with mock data.

```sh
pnpm --filter @pipeville/docs dev     # http://localhost:2830/ui/
```
