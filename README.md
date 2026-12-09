# Pipeville UI

The Porcelain design system for Pipeville apps: design tokens (light + dark), app shells, view
headers, buttons and a basic React UI kit. Extracted from Pipeville ID.

**Docs and examples:** <https://szydlovski.github.io/pipeville-ui/>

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
| Shells | `SidebarShell`, `NavItem`, `NavLabel`, `SidebarUser`, `SidebarUserMenu` · `AppBrand`, `AppSwitcher`, `AppTile`, `pipevilleApps` · `TopBarShell`, `TopBar`, `UserMenu`, `MenuItem`, `MenuSeparator` · `CenteredShell`, `AuthCard`, `FullPageLoader`, `CardLoader` |
| View headers | `PageHeader` (sidebar views: crumbs, title, description, actions) · `PageTitle` (top-bar pages) · `CardHeader` (centered cards) · `SectionHeader` (card sections, with count + actions) |
| Buttons | `Button` (primary / secondary / danger / ghost, `sm`/`xs`, `block`, `busy`) · `ButtonLink` · `IconButton` · `CopyButton` · `buttonClass()` |
| UI kit | `Field`, `Switch`, `Checkbox` · `Alert`, `ErrorAlert`, `InlineError`, `Spinner`, `Skeleton`, `SkeletonRows`, `Empty`, `LoadError` · `Dialog`, `ConfirmDialog` · `useToast` · `Card`, `Pill`, `Avatar`, `initials()` · `Brand`, `ThemeToggle` · icons (`I*`, `Logo`) |
| Theme | `getTheme`, `applyTheme` (system / light / dark, stored under `pv-theme`) |

The CSS classes behind the components (`.card`, `.row`, `.kv`, `.tr`, `.chip`, `.seg`, `.panel`, …)
are part of the kit too and can be used directly for markup that has no component yet.

## Develop

```sh
npm install
npm run build     # dist/ (ESM + .d.ts) and dist/styles
npm run dev       # rebuild on change (tsc --watch)
```

### Docs site

The landing page and component docs live in the suite's docs app, at
[`apps/docs/ui`](../../apps/docs/ui), served at <https://docs.pipeville.dev/ui/>. They build against this
package's `src/` directly, so they always show the current kit. Every example is a real module in
`apps/docs/ui/src/examples/` and the docs show its exact source; the full views in
`apps/docs/ui/src/views/` are pages from Pipeville ID rebuilt with mock data.

```sh
pnpm --filter @pipeville/docs dev     # http://localhost:2830/ui/
```
