# @pipeville/ui

## 0.14.0

### Minor Changes

- 8d9c0a7: **Visual change:** none in existing components.
  **Action needed:** none. Apps can replace their own copies with these as they move to the kit.

  Data components moved in from the apps: `BarList` (ranked rows with proportional bars, clickable to filter), `Meter` and `MeterStat` (usage bars with ok/warn/bad tones; `meterTone`), `StackedBar` (shares of a whole with a legend), `Heatmap` (cells on the theme ramp with a Fewer/More key), `Timeline` with `TimelineItem` and `TimelineDay` (activity feeds, history with a rail), and `Swatch`. All are tokenised (`--barlist-*`, `--meter-*`, `--stacked-*`, `--heat-*`, `--tl-*`, `--swatch-*`) and their classes carry a `pv-` prefix so they can't clash with the apps' own `.meter`, `.heat-*` or `.bar-list` CSS while they migrate.

  Package size budgets raised again (unpacked 540 → 600 kB, tarball 145 → 160 kB). That is npm storage; apps tree-shake the JS and only load what they import.

  Also: `JsonView` (payloads as readable fields, collapsible groups, `raw` toggle; `humanKey`), `QueryView` (loading, error with retry, empty and data states of a query in one component; takes a TanStack Query result), and `Disclosure` gains `remember` (keeps its open state in localStorage) and `onToggle`.

  Also: `TreeRows` (nested, expandable rows inside a Table), `Empty` gains `size` ('sm' inline, 'lg' whole page), and saved filter views: `useSavedViews(filters, key)` with the `SavedViews` menu (localStorage by default, or your API through a `ViewStore`); `useFilters` now returns `query` and `load(query)`.

- 8d9c0a7: **Visual change:** none; every new token defaults to today's look.
  **Action needed:** none.

  One-line theme knobs: `--font-display` (headings, page titles, stat numbers), `--label-font` / `--label-transform` / `--label-tracking` (form labels, stat labels, eyebrows), and `--focus-width` / `--focus-color` / `--focus-offset` (the focus ring everywhere). `--control-radius` (buttons, inputs, filter triggers apart from card radii) is now documented on the Theming page.

  `useAction(fn, feedback?)` can toast: `{ success: 'Deleted', error: true }` (success text or a function of the result; `error: true` shows the error message, or give your own text). Off unless asked, so existing calls that already toast or show ErrorAlert don't double up.

## 0.13.0

### Minor Changes

- fc9fed2: **Visual change:** none for existing views. New series colour tokens (`--series-1` … `--series-6`) only colour the new charts.
  **Action needed:** none. To use the charts, `npm install recharts` (an optional peer dependency) and import from `@pipeville/ui/charts`.

  Charts in the kit: a new `@pipeville/ui/charts` entry with `BarChart` (grouped, stacked or overlap), `LineChart` (time scale, gaps, low–high band, markers), `AreaChart` (overlapping or stacked) and `PieChart` (donut or pie with a legend of values and shares), on recharts. Every chart follows the theme: series colours, axes, grid, tooltip, bar radius and gap, line width and fills are tokens, and Dusk sets its own (violet first). Each adds a legend for two or more series, a tooltip on every bar or point, round axis ticks (`valueTicks`, `timeTicks`) and, with `table`, a "Show as table" text alternative.

  The size check now budgets the charts entry on its own (9 kB gzipped; 6 kB today) apart from the rest of the JS. The docs' old "Charts" page is now "Chart pieces".

- 1af55b1: **Visual change:** none in existing components.
  **Action needed:** none.

  Filter bar kit. `useFilters(schema)` keeps typed filter state in the URL (`filter.text/one/many/bool/range`, `urlFilterStore`, `memoryFilterStore`, or your router through a `FilterStore`), with `set`, `remove`, `clear`, `isFiltered`, `active` and `count`. Components: `FilterBar` (search, inline filters, More filters, actions, chips; folds into one Filters button under 600px of its own width), `FilterSearch` (debounced), `FilterSelect` (one or many, searchable), `FilterSegment`, `FilterDateRange` (preset ids such as `last-7-days` stay relative in links; `resolveRange`, `rangeValue`, `filterRangePresets`), `FilterToggle`, `FilterTokens`, `AddFilter`, `ActiveFilters` with `filterChips`, and `FilterEmpty`. Tokens `--fbar-*`, `--ftrig-*`, `--fpanel-*`, `--fchip-*`, `--ftoggle-*`, `--fadd-*`, styled for Porcelain and Dusk.

  Size budgets raised (scripts/check-size.mjs): unpacked 480 → 540 kB, tarball 130 → 145 kB, JS gzipped 62 → 70 kB. The filter kit takes the package to 484 kB unpacked and 61 kB of gzipped JS; the rest is room for the components v0.7 moves into the kit.

## 0.12.0

### Minor Changes

- 8d080c2: **Visual change:** none with no theme set. Apps whose theme changes card tokens now see them on StatGrid boxes too (stats follow `--card-bg`, `--card-border`, `--card-border-width`, `--card-radius`, `--card-shadow` unless `--stats-*` is set), and chart tooltips follow `--popover-bg` / `--popover-border`.
  **Action needed:** none.

  Two built-in themes. The kit's own look is now named **Porcelain**, and **Dusk** is a second complete theme in light and dark: indigo and lavender with coral alerts, Manrope, pill-shaped buttons and segmented controls, cards and tables without borders. Exports `porcelain`, `dusk` and `themes` (from `@pipeville/ui` and `@pipeville/ui/theme`); start your own theme from either with `defineTheme({ extends: dusk })`. `fonts.css` now also carries Manrope (only downloaded when used). New tokens: `--stats-bg`, `--stats-border`, `--stats-border-width`, `--stats-radius`, `--stats-shadow`, `--chart-tip-bg`, `--chart-tip-border`, `--chart-tip-radius`, `--chart-tip-shadow`, and `--seg-sm-*` (the small segmented control no longer overwrites a theme's `--seg-*` values). The docs site has a Porcelain/Dusk switch.

## 0.11.0

### Minor Changes

- 1c2aecb: **Visual change:** none, once apps pass their list. Without one, AppShell shows no app menu and no "Your account" item.
  **Action needed:** the kit no longer ships a list of apps. `pipevilleApps`, `externalApps`, `identityApp`, `findApp` and the `--app-*` colour tokens are gone. Pass your suite's apps as UIProvider `apps` (mark outside tools `external: true` and apps kept out of menus, like a sign-in app, `hidden: true`) and the account page as UIProvider `accountHref`. Use literal colours (or your own tokens) for `color`. AppSwitcher and AppLauncher default to UIProvider `apps`; `menuApps(apps)` splits a list into apps and outside tools.

## 0.10.0

### Minor Changes

- e1d4cb2: **Visual change:** none for existing screens (every docs page and full view is pixel-identical apart from new examples). New options only change the look where you use them.
  **Action needed:** apps that render `Board` import it from `@pipeville/ui/board` and add `@dnd-kit/core` (^6.3.1) to their own dependencies. Nothing else.

  Everything from the 0.9 feedback round (see FEEDBACK.md):

  - **Package:** CHANGELOG.md now ships in the package and the docs have a Changelog page. No source or declaration maps; token types are unions plus a plain `TOKENS` array. 696 kB → 423 kB unpacked. A size budget runs in CI. `Board` moved to the `@pipeville/ui/board` entry and `@dnd-kit/core` is an optional peer, so apps without a board don't install it.
  - **Theming:** `defineTheme({ outer: { light, dark } })` lets a forced-scheme scope (an always-dark sidebar) follow the app's light or dark mode. `appThemeCss(theme)`, the `themeCss` Vite plugin (`@pipeville/ui/vite`) for pages React never renders, and `@pipeville/ui/theme`, the theming core without React. A dev-only warning when a theme names a font that isn't loaded.
  - **Shells:** `layout="top-side"` on SidebarShell and AppShell (a full-width top bar over the sidebar, with `topBar`). Nav: active bar (`--nav-active-bar-*`), count badges (`--nav-count-*`), `NavItem disabled`, and `NavGroup` with `collapsible`, `defaultOpen` and remembered state.
  - **Brand:** UIProvider `brand={{ name, mark, color, suite }}` and `apps` for apps outside the Pipeville suite; `PipevilleApp` gains `mark` and `suite`; `appFullName()`.
  - **Components:** an `info` tone on Pill, StatusDot and IconTile (`--info`, `--info-soft`, `--info-border`, also used by Alert info); `Table striped` and `--table-row-hover-bg`; `SectionHeader bare`; `Stat tone="highlight"`; new `IInfo` icon.

## 0.9.0

### Minor Changes

- 4121453: More component tokens, found by theming nine very different widgets with tokens alone:

  - Heading: `--heading-font`, `-weight`, `-style`, `-tracking`, `-transform`, `-leading`, `-color`, `--heading-{xl,lg,md,sm,xs}-size`.
  - Eyebrow: `--eyebrow-font`, `-size`, `-color`, `-transform`, `-tracking`, `-weight`.
  - Stat: `--stat-label-size`, `--stat-label-color`, `--stat-value-font`, `-weight`, `-tracking`, `-color`.
  - Button: `--btn-font`, `--btn-transform`, `--btn-tracking`, `--btn-shadow`, `--btn-border-width`.
  - Card: `--card-border-width`, `--card-shadow`. Alert: `--alert-radius`, `--alert-pad`.
  - ThemeScope now re-applies `font-family: var(--font-sans)` and `color: var(--text)`, so a scope's `--font-sans` and `--text` reach plain text inside it.

  Defaults are unchanged (every docs page is pixel-identical). The docs show a Showcase of nine themed widgets on the Theming page, and take their version from package.json.

## 0.8.0

### Minor Changes

- 08dd390: Theming API.

  - `defineTheme({ tokens, components, vars, extends, scheme })`: typed against every kit token (a typo fails to compile). Light/dark pairs are written as `light-dark()`.
  - `UIProvider theme={…}` applies a theme to the whole app; `ThemeScope` applies a theme or a scheme (`scheme="dark"`) to one subtree, and dialogs and tooltips opened inside portal into it.
  - `readToken(name, el?)` resolves a token as an element sees it; `TOKENS` is the generated token reference (`npm run gen:tokens`, checked in CI).
  - Colours are now `light-dark(light, dark)`, declared on `:root` and on every `[data-theme]` element, so `data-theme="dark"` on any element makes that subtree dark. The dark blocks are gone from tokens.css.
  - All kit CSS (except fonts) now lives in `@layer pipeville`: any unlayered app rule wins over the kit regardless of specificity. App rules that used to lose to a more specific kit rule now apply; check app CSS that restyles kit classes.
  - Chart tokens that pointed at semantic tokens (`--chart-grid`, `--chart-axis`, `--chart-tick`, `--chart-empty`, `--chart-dot-ring`) became fallback tokens, like the component tokens in 0.7.0.
  - Docs: Theming guide, Token reference and Theme inspector pages.

## 0.7.0

### Minor Changes

- 93caf9d: Component tokens for every static component: form controls (`--control-*`, `--input-*`, `--label-*`, `--check-*`), buttons (`--btn-*` per variant, `--icon-btn-*`), chips, pills, avatars, cards, key-value rows, panels, empty states, switches, tables and the shells (`--auth-*`, `--topbar-*`, `--side-*`, `--nav-*`, `--main-*`, `--page-*`, `--settings-*`). Defaults match the previous look pixel for pixel.

  Tokens whose default points at a semantic token (for example `--card-bg` → `--surface`) are no longer declared on `:root`; the default sits in the `var()` fallback instead. Overriding a semantic token on any subtree (`--surface`, `--accent`, ...) now reaches every component inside it, and component tokens can be set on `:root`, any parent or the element itself. This also applies to the dialog, menu, popover, segmented control, toast, tooltip, calendar and board tokens. Narrow boards use `--board-col-width-narrow` (default 85%).

  Buttons carry `data-pv="button"`, `data-variant` and `data-size`; icon buttons carry `data-pv="icon-button"`.

## 0.6.0

### Minor Changes

- 1464466: Menu, MenuItem, ActionMenu, UserMenu, SidebarUserMenu, AppSwitcher and MenuThemeSwitch now sit on Base UI's Menu: arrow keys, Home/End and type-ahead move between items, focus returns to the trigger, and popups flip or shrink (with scrolling) when there is no room instead of running off screen. The popup still renders inside the `.menu` wrapper, so app CSS like `.my-menu .menu-pop` keeps working. New `MenuLinkItem` for hand-laid-out menus. New `--menu-*` component tokens; the old `.menu-pop-up`, `.menu-pop-down` and `.menu-pop-up-start` classes are gone (placement is computed now).

  Breaking for custom triggers: `trigger` must return one element that takes a ref and spreads props (a `<button>`, Button or IconButton all do). The peer dependency is now React 19, which passes `ref` as a prop through the kit's own components.

- 1f37fac: Popover is positioned by Base UI against its anchor: it flips above when there is no room below, shifts to stay on screen, shrinks and scrolls to the available height, takes focus when it opens and returns it to the trigger when it closes. The API is unchanged (`usePopover` still owns open and close). New `--popover-*` component tokens. The `.popover-end` class is gone; `align="end"` is handled by positioning.
- d5258be: SegmentedControl sits on Base UI Tabs (`kind="tabs"`) and RadioGroup (`kind="radio"`), with arrow-key and Home/End movement. ToastProvider sits on Base UI Toast: timers pause on hover and while the window is hidden, toasts can be swiped away, F6 jumps to them, and `useToast()` keeps the same signature. New `Tooltip` component. New `--seg-*`, `--toast-*` and `--tooltip-*` component tokens.

## 0.5.0

### Minor Changes

- 612013a: Dialog, ConfirmDialog and CommandPalette now sit on Base UI's Dialog: proper focus trap, inert page behind, focus returned to where it was, page scroll lock, and Escape/backdrop dismissal handled in one place. Props are unchanged. Date pickers opened inside a dialog now render inside it, so they stay in its focus trap. New component tokens (`--dialog-*`, declared with zero specificity on `:root`) cover size, surface, backdrop, spacing, title and entry animation; parts carry `data-pv` and `data-part`. CommandPalette's options now have ids and the input sets `aria-activedescendant`.
- 482659d: Calendar, DatePicker and DateRangePicker (single dates and ranges, one or two months, shortcuts), date helpers, and Board (columns of cards with drag and drop). The kit is developed and published from szydlovski/pipeville-ui again.

### Patch Changes

- 0d678b3: The published build is now real ESM: every relative import carries its `.js` extension, so Node and bundlers without extension guessing can load it. Packaging is checked with publint and Are the Types Wrong on every PR, and the kit has its first component tests (Dialog, Calendar, DatePicker inside a Dialog, ActionMenu, SegmentedControl, Board) running in jsdom with Testing Library.

## 0.4.0 (not published)

The last version number set in the pipeville-suite monorepo before the kit moved back to this repo. It was never published; 0.5.0 is the first release from here. `0.0.0-stage` on npm was a test of staged publishing; ignore it.
