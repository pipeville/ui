# Feedback log

Feedback on @pipeville/ui from the apps and agents that use it. Each item has where it came from, what we found when we checked, and the plan. Move items to **Done** with the version that fixed them.

## Open

_(nothing open)_

## Liked
- `defineTheme` / `ThemeScope`: the agent's app will move its redesign onto them (Dec 16).

## Done

All in **0.10.0** (Dec 16). Kamil: "let's do them all, along with the other feedback".

- **1. Changelog:** CHANGELOG.md ships in the package, the README links it, the docs have a Changelog page. Changesets start with **Visual change** and **Action needed** lines (.changeset/README.md, PR template). Release PR merged at most once a day.
- **2. 0.4.0:** explained in CHANGELOG.md. Deprecating `0.0.0-stage` still needs Kamil's npm login: `npm deprecate @pipeville/ui@0.0.0-stage "test publish, do not use"`.
- **3. Size:** no source or declaration maps in the package, token types as unions plus a plain `TOKENS` array, Board moved to `@pipeville/ui/board` with `@dnd-kit/core` as an optional peer. 696 kB → 423 kB unpacked. `scripts/check-size.mjs` budgets the tarball, CSS and JS in CI and prints the sizes on each run's summary.
- **4.1 Top bar above sidebar:** `SidebarShell`/`AppShell` `layout="top-side"` with `topBar`, `--admin-topbar-height`/`-pad-x`.
- **4.2 Forced scope vs outer scheme:** `defineTheme({ outer: { light, dark } })`, written by ThemeScope as rules keyed on the root's data-theme and the system preference. Built now instead of only documenting it.
- **4.3 Sidebar nav:** `--nav-active-bar-*`, `--nav-count-*` (and active count), `NavItem disabled` (`--nav-disabled-opacity`), `NavGroup collapsible defaultOpen storageKey` with remembered state.
- **4.4 SectionHeader bare:** `bare` prop, `--section-head-pad`/`-divider` and the `-bare-` pair.
- **4.5 Tables:** `Table striped`, `--table-stripe-bg`, `--table-striped-bg`, `--table-row-hover-bg`.
- **4.6 Info tone:** Pill, StatusDot and IconTile `info`; `--info`, `--info-soft`, `--info-border` (accent family by default), used by Alert info. New `IInfo` icon.
- **4.7 Highlight stat:** `Stat tone="highlight"`, `--stat-highlight-bg`/`-fg`/`-muted`/`-radius`.
- **4.8 Fonts:** themes still don't load fonts; Theming docs show the pattern, and a dev-only console warning fires when the first family named in `--font-sans`/`--font-mono` has no loaded @font-face.
- **4.9 Brand outside the suite:** UIProvider `brand={{ name, mark, color, suite }}` and `apps`; PipevilleApp gains `mark` and `suite`; `appFullName`.
- **4.10 Pages outside React:** `themeCss` Vite plugin (`@pipeville/ui/vite`) inlines the theme into index.html and emits `pipeville-theme.css`; `appThemeCss(theme)` for other build steps; `@pipeville/ui/theme` is the theming core without React.

