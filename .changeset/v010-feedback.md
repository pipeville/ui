---
"@pipeville/ui": minor
---

**Visual change:** none for existing screens (every docs page and full view is pixel-identical apart from new examples). New options only change the look where you use them.
**Action needed:** apps that render `Board` import it from `@pipeville/ui/board` and add `@dnd-kit/core` (^6.3.1) to their own dependencies. Nothing else.

Everything from the 0.9 feedback round (see FEEDBACK.md):

- **Package:** CHANGELOG.md now ships in the package and the docs have a Changelog page. No source or declaration maps; token types are unions plus a plain `TOKENS` array. 696 kB → 423 kB unpacked. A size budget runs in CI. `Board` moved to the `@pipeville/ui/board` entry and `@dnd-kit/core` is an optional peer, so apps without a board don't install it.
- **Theming:** `defineTheme({ outer: { light, dark } })` lets a forced-scheme scope (an always-dark sidebar) follow the app's light or dark mode. `appThemeCss(theme)`, the `themeCss` Vite plugin (`@pipeville/ui/vite`) for pages React never renders, and `@pipeville/ui/theme`, the theming core without React. A dev-only warning when a theme names a font that isn't loaded.
- **Shells:** `layout="top-side"` on SidebarShell and AppShell (a full-width top bar over the sidebar, with `topBar`). Nav: active bar (`--nav-active-bar-*`), count badges (`--nav-count-*`), `NavItem disabled`, and `NavGroup` with `collapsible`, `defaultOpen` and remembered state.
- **Brand:** UIProvider `brand={{ name, mark, color, suite }}` and `apps` for apps outside the Pipeville suite; `PipevilleApp` gains `mark` and `suite`; `appFullName()`.
- **Components:** an `info` tone on Pill, StatusDot and IconTile (`--info`, `--info-soft`, `--info-border`, also used by Alert info); `Table striped` and `--table-row-hover-bg`; `SectionHeader bare`; `Stat tone="highlight"`; new `IInfo` icon.
