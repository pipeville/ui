# Feedback log

Feedback on @pipeville/ui from the apps and agents that use it. Each item has where it came from, what we found when we checked, and the plan. Move items to **Done** with the version that fixed them.

## Open

### 1. No changelog where consumers look
- **From:** an app agent upgrading to 0.9 (Dec 16). Five releases in about three hours, with no notes it could find, so it had to build and screenshot-diff to know the upgrade was safe.
- **Found:**
  - Changesets does write `CHANGELOG.md` in the repo and creates GitHub Releases (v0.5.0 to v0.9.0).
  - But the npm tarball ships only `dist`, README and LICENSE, so the notes aren't in `node_modules` or on the npm page. The README doesn't link to them.
  - The entries also don't say whether an upgrade changes the look.
- **Plan:**
  - Add `CHANGELOG.md` to `files`, link it from the README and the docs header, and add a Changelog page on the docs site rendered from the same file.
  - Every changeset starts with one line: **Visual change: none** or **Visual change: …**, plus **Action needed: none** or the steps. The PR template asks for it.
  - Batch work into fewer releases: merge the Release PR at most once a day unless a fix is urgent.

### 2. 0.4.0 is missing on npm
- **From:** the same agent.
- **Found:** this is not a failed publish. 0.4.0 was the version set in the monorepo just before the kit moved here (PR 75 in pipeville-suite). The monorepo never published it, and the first release from this repo was 0.5.0. `0.0.0-stage` is a leftover from testing staged publishing.
- **Plan:** say so in CHANGELOG.md under a "0.4.0 (not published)" heading. Deprecate `0.0.0-stage` on npm (`npm deprecate @pipeville/ui@0.0.0-stage "test publish, do not use"`), which needs Kamil's npm login.

### 3. Package size doubled, and every app installs Base UI and dnd-kit
- **From:** the same agent. It reported 1.1 MB, and that apps without a board still pull in dnd-kit.
- **Found:**
  - npm reports 696 kB unpacked for 0.9.0, against 211 kB for 0.3.0. About 416 kB of that is source maps and declaration maps.
  - `tokens.generated.d.ts` is 64 kB, because it carries every token as a literal object type.
  - `@base-ui/react` and `@dnd-kit/core` are dependencies, so every app installs them. Bundles are already tree-shaken (`sideEffects` covers only CSS), so an app that never renders Board ships no dnd-kit code. Only the install is larger.
- **Plan:**
  - Drop `declarationMap` and source maps from the published build (keep them in dev), and emit the token list as a plain array with a `TokenName` union so the d.ts gets smaller.
  - Make `@dnd-kit/core` an optional peer dependency used only by Board, and document "install @dnd-kit/core to use Board". Do this in a minor version with an "Action needed" note.
  - Keep Base UI as a dependency, since most overlay components need it.
  - Add a size-limit check in CI for the tarball, the JS entry and styles.css, and report the size of each Release PR in its body.

### 4. Redesign "design D" as one `defineTheme()`: ten gaps
From an app agent that rebuilt a redesign on 0.9 with one `defineTheme()` and no CSS overrides (Dec 16). Kamil: we don't have to support everything. Each gap has a recommendation (**Support**, **Partly** or **Skip**) and, for anything we take, a size: S is under a day, M is about a day, L is more.

| # | Gap | What we found | Proposed fix | Rec. |
|---|---|---|---|---|
| 4.1 | No layout with a top bar above a sidebar | Shells are Centered, TopBar and Sidebar, with no combination. PipeBricks needs the same "dual" layout. | Add `AppShell layout="top-side"` (top bar across the full width, sidebar below it, content to the right), with `--topbar-*` and `--side-*` tokens already in place. Do it together with the PipeBricks shell layouts task. | **Support** (M) |
| 4.2 | A forced-dark scope can't tell light mode from dark mode | `light-dark()` resolves against the scope's own scheme, so a sidebar forced dark gets the same colours whether the app around it is light or dark. Nothing in CSS can read the outer scheme. | Add `defineTheme({ modes: { 'dark-in-light': {...}, 'dark-in-dark': {...} } })`, written as `[data-theme] [data-theme='dark']` rules keyed on the root's `data-theme`. Alternative: document that a forced scope gets its own small theme (`ThemeScope theme={sidebarDark}`), which already works. | **Partly**: document now, add `modes` only if a second app needs it (S) |
| 4.3 | Sidebar nav items have no active bar, count badges, disabled state or foldable groups | `NavItem` already takes `count`. Active is a background only, with no bar token. There's no `disabled`, and `NavGroup` doesn't fold. | Add tokens `--nav-active-bar-width`/`-color` (default 0) and `--nav-count-bg`/`-fg`. Add `disabled` (aria-disabled, `--nav-disabled-opacity`). Add `NavGroup collapsible defaultOpen` with a Disclosure-style toggle and remembered state. | **Support** (S–M) |
| 4.4 | A section header outside a card can't drop the card's padding and divider | `SectionHeader` is built for inside a card: it has card padding and a bottom divider. | Add `SectionHeader bare` (no padding or divider) and tokens `--section-head-pad`/`-divider` so a theme can change both. | **Support** (S) |
| 4.5 | Tables have no zebra rows, and clickable rows have no hover | Clickable rows (`TableRow onClick`) do get a hover, but it is hard-coded to `--surface-2`, so a theme can't reach it. There's no zebra. | Add tokens `--table-row-hover-bg` and `--table-stripe-bg` (default none, applied to `:nth-child(even)`), plus a `Table striped` prop. | **Support** (S) |
| 4.6 | No "info" tone, so info shows in green | `Alert kind="info"` exists (accent tint). The gap is Pill, StatusDot and IconTile, which have no info tone, so apps used ok (green). | Add an `info` tone to Pill, StatusDot and IconTile, and semantic `--info`/`--info-soft`/`--info-border` (default = accent family) used by Alert info too. | **Support** (S) |
| 4.7 | No dark highlighted Stat card | `Stat` tones are `bad` and `none`. | Add `Stat tone="highlight"` with `--stat-highlight-bg`/`-fg`/`-label` (default primary ink, inverted text). | **Support** (S) |
| 4.8 | The theme can't load fonts; the kit only ships Inter | A theme is CSS variables, and loading a font is an import in the app's bundler. Putting @font-face in themes would hide network loads inside a JS object. | Don't load fonts from themes. Document the pattern (`import '@fontsource-variable/manrope'` + `tokens: { '--font-sans': "'Manrope Variable', …" }`). Optionally, a `fonts` field that is checked in dev: warn when `--font-sans` names a family `document.fonts` doesn't have. | **Skip loading; Support the dev warning** (S) |
| 4.9 | The brand mark needs an entry in the kit's app list | `Brand`/`AppBrand` look up `pipevilleApps`, which only knows Pipeville apps. | Let UIProvider take `brand={{ name, mark, color }}`, or `apps` to extend or replace the list, so non-Pipeville apps get the kit's brand slot. This is part of the slots task. | **Support** (S) |
| 4.10 | Sign-in error pages are rendered outside the app and keep the old colours | Pages that render before React (server error pages, OAuth callback errors) never see `UIProvider theme`. | Add `theme.css()` to a static stylesheet at build time, e.g. a tiny `writeThemeCss(theme, 'public/theme.css')` helper or Vite plugin, linked from index.html and server templates. Document it. | **Support** (S) |

Suggested order: 4.6, 4.5, 4.4, 4.7 and 4.3 (small, token-shaped) → 4.9 and 4.10 → 4.1 with the PipeBricks shells → 4.2 if needed.

## Liked
- `defineTheme` / `ThemeScope`: the agent's app will move its redesign onto them (Dec 16).

## Done
_(nothing yet)_
