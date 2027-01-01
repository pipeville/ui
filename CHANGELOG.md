# @pipeville/ui

## 0.27.0

### Minor Changes

- 6b0f094: **Visual change:** `Grid` folds into one column under 640px for custom `columns` too, such as `"2fr 1fr"`. Before, only a number folded. `auto-fit` and `auto-fill` columns still wrap by themselves.
  **Action needed:** Add `keep` to a Grid with custom `columns` that should stay side by side on phones, such as `"auto 1fr"`.

  On iPhones:

  - A tall Dialog, ConfirmDialog, FormDialog or CommandPalette fits the visible screen, so its buttons stay in reach. Before, its end was behind the browser's toolbar.
  - Native date and time inputs (`<Field type="date">`) keep to their column, with the value centred vertically.

  Remove your own fixes for these, if you have any.

### Patch Changes

- b553b14: **Visual change:** SidebarShell and AppShell: a menu taller than the screen scrolls between the search and the account menu, in the sidebar and in the mobile drawer. Before, the search was squashed and the last entries and the account menu were out of reach. Menus that fit look the same.
  **Action needed:** None. Remove your own fix for this, if you have one. If your theme's `--side-pad` has sides under 14px, set the new `--side-bleed` token to the same width.

  On a window under 400px high, such as a phone on its side, the whole sidebar scrolls. The drawer now follows the visible height of the screen on phones, so the browser's bars don't cover its bottom.

## 0.26.0

### Minor Changes

- fb142ad: **Visual change:** Dusk is monochrome and airier everywhere: ink on soft greys, no borders or dividers, lighter text, more room. Porcelain looks the same.

  **Action needed:** none for most apps. If your app extends `dusk`, check colours matched to its old violet and layouts that count on its control heights (default 40px to 44px).

  Only status colours and the later chart series still carry a hue. No text is above weight 500.

  New tokens, for any theme: `--link-decoration` and `--link-underline` (underline links whose colour matches the text),
  `--card-body-pad`, `--warn-border`, `--code-input-border`, `--code-input-bg`, `--kbd-border`, `--kbd-bg`,
  `--brand-tag-border`, `--brand-tag-bg`, `--step-mark-border`, `--step-mark-bg`, `--alt-bg` and `--file-bg`.

## 0.25.0

### Minor Changes

- a48065f: **Visual change:** none
  **Action needed:** None. An app with its own `messages` in another language should add `keyboardShortcuts`, `showShortcuts` and `resizePane`.

  New:

  - `confirmDialog` and `promptDialog` ask a question from any code, also outside React, and give the answer as a promise. UIProvider draws them, over the dialog that is open if there is one.
  - `Tabs`: underlined tabs that switch what is shown in place.
  - `RadioCards`: a choice of a few options with a line of explanation each.
  - `Textarea`, `TextareaField`: `grow` makes the field as high as its text, up to `maxRows`.
  - `ShortcutSheet`: a list of the page's shortcuts, opened by "?". `useHotkey` takes a `label` and a `group` for it.
  - `Prose`: the kit's look for written text, and for the editable element of a rich text editor.
  - `IconButton`: `pressed` makes it a toggle.
  - `CommandPalette`: `onQuery` leaves the search to your server. Items take `group`, `detail`, `picture`, `status` and `id`; `groupNotes` puts a line under a group.
  - `SplitPane`: two parts with a bar between them to drag.

  Size budgets go up for the above: `styles.css` to 32 kB, `core.css` to 23 kB and the JavaScript to 143 kB (gzip), the package to 1,225 kB unpacked.

## 0.24.0

### Minor Changes

- e378280: **Visual change:** Tables with `auto`, `max-content`, `min-content` or `fit-content()` in `columns` now size those columns by the widest cell over all rows, so the rows line up; before, every row sized its own. The name of a folding TableGroup starts at the left when it wraps. In Polish, a date outside its limits reads "Wpisz … lub później" and "Wpisz … lub wcześniej".
  **Action needed:** None. An app with its own `messages` in another language should add `timePattern`, `invalidTime` and `invalidDateTime`.

  New:

  - `Table`: `stack` shows each row as a block, with the headings in front of the cells, while the columns don't fit the frame. Every column stays, also with inputs in the cells. Tokens: `--table-stack-gap`, `--table-stack-label`.
  - `TableHead`: `sortable`, `sort` and `onSortChange` turn headings into sort buttons. The app sorts the rows.
  - `TimeInput`, `TimeField`, `DateTimeInput`, `DateTimeField`: typed times, with a calendar for the date and an optional `timeZone`.
  - `@pipeville/ui/auth-css`: the styles of a sign-in page as one string, for HTML a server renders without React.
  - `NumberInput`, `NumberField`: `onType` reports the number on every keystroke, for a total or a check that follows the typing. `onChange` still waits until the field is left.
  - `Calendar`: `openOn` is the day it opens on while nothing is chosen.

  Fixed:

  - `DateInput`, `DateTimeInput`: the calendar of an empty field opens on `referenceDate`.
  - `Combobox`: typing in a closed field no longer loses the first letter.

  Size budgets go up for the above: `styles.css` to 31 kB, `core.css` to 22 kB and the JavaScript to 137 kB (gzip), the package to 1,185 kB unpacked. `auth-css` gets its own, 8.5 kB.

## 0.23.1

### Patch Changes

- b7a7629: **Visual change:** none
  **Action needed:** none

  Corrected and shortened the documentation: the README, the docs site, and the doc comments of RailShell (what its slots
  do on phones) and FilterBar `count`.

- 2167005: **Visual change:** none
  **Action needed:** none

  Fixed "window is not defined" in app tests that end soon after dropping a tile (`@pipeville/ui/dnd`).

## 0.23.0

### Minor Changes

- c0dc969: **Visual change:** `Text` and `TextLink` show `weight="semibold"` and `weight="regular"` again: 0.22.0 removed the two classes behind them by mistake. The StatusBars tooltip wraps a long note (up to 320px wide) and stays between the ends of the bars. A chart's data table scrolls in its own frame past 360px (`--chart-table-max-height`).

  **Action needed:** None. An app with its own rule to wrap the StatusBars tooltip can delete it.

  Fixes:

  - `Text`, `TextLink`: the semibold and regular weights work again. A new test fails when a component uses a class with no CSS rule.
  - `Table`, `Board`: visually hidden text in a table wider than the screen no longer makes the whole page slide sideways on phones.
  - `StatusBars`: long notes no longer run out of the tooltip.

  New:

  - Charts: `tableReverse` lists the last row of `data` first in the data table, for the newest reading on top.
  - `QueryCard`: `level` (2, 3 or 4) sets the heading's level, for a card under a section heading. `SectionHeader` takes `as="h4"` too.
  - `StatusBars`: `mark` on an item (`split` or `dashed`) cuts the bar, to tell two results of one tone apart without relying on colour. With `time`, a marked bar is drawn full height. `ChartLegend` items take the same `mark`.

  The size budget of `data.css` goes from 5.2 kB to 5.5 kB (gzip), for the marks and the scrolling data table.

## 0.22.0

### Minor Changes

- 203b458: **Visual change:** yes, small ones: styles that lost to weaker ones now apply (list below), and file sizes read "120 bytes" and "21.7 GB".
  **Action needed:** yes. The old class names and about 60 unused classes are gone, and nothing warns you when a class stops existing. Search your app for the names below, then **look at every screen, on a phone width too, before you deploy**: something may have broken.

  Removed. A class without its style just looks plain, so the build stays green:

  - `@pipeville/ui/legacy-classes.css`, the names from before 0.15 without `pv-` (`.card`, `.btn2`, `.row`, `.muted`). This import does fail the build. Use the components, or the `pv-` names.
  - Classes that have a component:
    - `pv-round-icon`, `pv-square-icon`, `pv-row-icon` (with `pv-ok`, `pv-warn`, `pv-bad`): **IconTile**
    - `pv-status-on`, `pv-status-off`, `pv-dot-ok`, `pv-dot-off`: **Pill** with `dot`, or **StatusDot**
    - `pv-grid-2`, `pv-grid-3`: **Grid**
    - `pv-stack`, `pv-hstack`: **Stack**, **Row**
    - `pv-form-panel`: **Card** with `padded` and `subtle`
    - `pv-auth-note`, `pv-sub`: **Text** with `tone="muted"`
  - Utilities, for your own CSS or the `gap` of Stack and Row:
    - margins: `pv-m-0`, `pv-mt-2`, `-4`, `-6`, `-12`, `-16`, `-24`, `pv-mb-4`, `-8`, `-12`, `-16`, `pv-mr-4`, `-8`, `pv-ml-auto`
    - padding: `pv-p-0`, `pv-p-12`, `pv-pt-8`, `-16`, `pv-pb-8`, `-16`, `pv-px-16`, `-24`, `pv-py-8`, `-10`, `-12`
    - the rest: `pv-border-0`, `pv-border-t`, `pv-flex-none`, `pv-hidden`, `pv-inline-block`, `pv-inline-flex`, `pv-lh-tight`, `pv-overflow-hidden`, `pv-overflow-x-auto`, `pv-regular`, `pv-self-auto`, `pv-semibold`, `pv-tracking-tight`, `pv-uppercase`
  - `useTheme`, `getTheme`, `applyTheme` and the type `Theme`: `useColorScheme`, `getColorScheme`, `applyColorScheme` and `SchemePreference`, the same things under their names since 0.15. The type check finds these.

  Renamed: SwatchPicker's `--swatch-size`, `--swatch-gap`, `--swatch-border` and `--swatch-on-ring` are `--swatch-picker-size`, `--swatch-picker-gap`, `--swatch-picker-border` and `--swatch-picker-on-ring`. RowTitle has the class `pv-row-title` instead of `pv-grow`.

  Fixes. If your app overrides these, the overrides can go:

  - **Swatch** is 8px again. SwatchPicker had a token of the same name and made every swatch 24px.
  - **AppLauncher** tiles are 60px with their own corners, and the external badge has its size.
  - **SettingRow** wraps its control under the text when the text would get less than 220px.
  - On a phone, a centered **AuthCard** keeps its 32px on top.
  - A new check opens every example in a browser and fails when a style loses to a weaker one in another file.

  New:

  - **Table** `phone={{ hide: [2, 3] }}` drops columns on a phone, so the table fits instead of scrolling sideways.
  - **QueryCard**: a Card with a heading and its loading, failed, empty and data states built in.
  - **StatusBars** `time`: each item stands at its own time (`at`), and `gap` hatches the stretches where nothing happened. `domain`, `since` and `gapLabel` go with it. **ChartLegend** items can be `hatched`.
  - **FormDialog** `note`, beside the buttons, and `initialFocus`, the field to start in. **Dialog** and **Drawer** take `initialFocus` too.
  - **Charts** `tableHref` links the rows of "Show as table".
  - `formatFileSize` writes "120 bytes" and keeps one decimal below 100: "21.7 GB".

  Size budgets: package 1,115 / 296 kB, down from 1,220 / 315 kB without the old names. JS 130 kB, up from 128 kB, for the time axis and QueryCard; an app ships the components it imports only.

## 0.21.0

### Minor Changes

- 9fe463b: **Visual change:** none for existing screens, except that a QueryView inside a Table draws its loading, error and empty states as table rows.
  **Action needed:** none. If a CodeBlock has its own CopyButton beside it, `copy` replaces the pair.

  New components:

  - **RelativeTime**, with `formatRelativeTime` and `formatDuration`: "3 min ago", "yesterday", "in 2 hr", "2m 5s". It keeps itself current, shows the exact time on hover and speaks the app's language.
  - **FormDialog**: a dialog with a form. Enter submits, the button is busy, it closes when `onSubmit` is done and shows what it throws. With the new `fieldErrors` on UIProvider, a refused form puts each message under its field.
  - **MultiCombobox** and **MultiComboboxField**: pick several of many by typing, each pick a chip in the field.
  - **SwitchField**: a switch with a visible label and hint.
  - **CopyField**: a read-only value with a copy button in it.
  - **TableExpandRow**, **TableGroup**, **TableFullRow** and **TableSkeleton**: rows that open to show more, rows under a heading, one cell across every column, and placeholder rows in the table's own columns.
  - **StatusBars**: one bar per day, check or run, coloured by how it went.
  - **Delta**: the change against the period before, with `better="lower"` for errors and load times.
  - **LoadMore** and **PrevNext**: the end of a list without page numbers.

  New props:

  - **Field** and **Input**: `start` and `end` put a prefix, an icon, a unit or a button inside the box.
  - **Stat**: `loading`.
  - **CodeBlock**: `copy` and `copyLabel`. **CopyButton** `value` may be a function.
  - **DateRangePicker** and **FilterDateRange**: `steppers`. FilterDateRange also takes `min` and `max`. `shiftRange` moves a range by its own length.
  - **AppLogo**: `size="sm"`, an `icon` in place of the letters, and a fallback when the logo doesn't load.
  - **TabNav** items: `render`, for a router link that takes more than an address.
  - **Switch**: `label` is optional, for a switch that a `<label>` points at.
  - `downloadFile` saves text or a Blob. `formatFileSize` goes up to TB and takes `{ binary: true }`.

  Size budgets: styles 30 kB, data.css 5.2 kB, JS 128 kB, package 1,220 / 315 kB, for the new components. core.css grew by 1 kB, inside its budget; an app ships the script of the components it imports only.

## 0.20.0

### Minor Changes

- 99b60d6: **Visual change:** none, except a skip link in RailShell that shows when it gets keyboard focus.
  **Action needed:** none for most apps. If you style or select `.fsearch`, `.fsel`, `.ftoggle`, `.fdate`, `.ftokens`, `.fadd`, `.fviews`, `.cal-with-presets`, `.app-switcher-btn` or `.palette`, use your own `className` instead: these unstyled leftovers are gone.

  Fixes:

  - **IconButton** with `href` passes `onClick`, `ref`, `data-*`, `aria-*` and other props to the link; before, they were dropped. With `disabled` it is drawn as a disabled button.
  - **Search ignores accents everywhere**, as in Combobox: "lodz" finds "Łódź" in `useSearch`, FilterSelect, FilterTokens, AddFilter and CommandPalette. Words match in any order, and `useSearch` finds them across an item's fields.
  - **Chart tokens** `--chart-grid`, `--chart-axis`, `--chart-band`, `--chart-crosshair`, `--chart-dot-ring` and `--series-other` are in `TOKENS`, so `defineTheme` accepts them and `readToken` reads them.
  - **useAction** stays `busy` until every overlapping run is done.
  - **RailShell** starts with a "Skip to content" link, like SidebarShell.
  - `rangePresets` have fixed ids, so rewording a shortcut can't break saved links.
  - **Fieldset** takes the props of its root element.
  - Calendar reuses its date formatters instead of building one per day.

  Editors now show a description for every component. The docs site's props tables were corrected against the types, and CI keeps them in step.

- fdf0f3c: PageBar and PanelSection fixes:

  - PageBar wraps: when the actions don't fit beside the title (a SidePanel open beside the page), they move to a second line instead of running over the breadcrumbs and title.
  - PageBar inside SidePanelLayout keeps the 16px below it (the layout sets `--page-bar-gap: 0`, since it adds no gap of its own).
  - PageBar `title` is optional. A new `lead` slot holds tabs or another control after the title or in its place, and `label` names a page without a visible title (a visually hidden h1).
  - PanelSection's body indent is a token, `--panel-section-indent` (default 22px), for narrow editor columns.

## 0.19.0

### Minor Changes

- 53bab92: **Visual change:** none for existing screens, except: a date picker's shortcuts, a table's select-all and similar built-in texts can now be translated (English stays the default), and printing hides the shell's navigation and page actions.

  **Action needed:** a Field's `className` now goes on the whole field (label, input, hint), as on every other form component. If you used it to style the input, use `inputClass`, or the new `size` and `mono`. If you target `.nav-group-label`, it is now `.pv-nav-group-label`.

  For apps with many forms, tables and amounts, and for apps in another language:

  - **Translations.** Every word the kit writes itself is in one dictionary: pass `messages` (any part of it) to UIProvider. Polish is ready in the new entry `@pipeville/ui/locales`. `locale` on UIProvider sets how dates and numbers are written and read. `useMessages` and `useLocale` give both to your own components.
  - **Combobox** and ComboboxField: pick one of many by typing, without accents and in any word order, with groups, recent picks (the app keeps them), actions, and search on the server.
  - **DateInput, NumberInput** and their Fields: typed dates and amounts, read in the locale's own format. Text that can't be read, or could mean two things, stays in the field with a message and never becomes a value. `parseDateInput`, `formatDateInput` and `parseNumber` do the same for pasted rows.
  - **PeriodPicker** (month, quarter, year) with `periodOf`, `periodRange`, `shiftPeriod`, `formatPeriod`.
  - **Table**: rows with `onClick` that work from the keyboard, `selected` and `total` rows, `align` for whole columns, `stickyHead`, and TableSelectAll / TableSelectCell on useGridSelection.
  - **Drawer**: a modal panel for one record. `beforeClose` on Drawer and Dialog can keep them open while changes are unsaved.
  - **FileButton, FileDrop** and `formatFileSize`. **Stepper** for a process in order. **InfoHint** for a short explanation, also as `info` on Field and SectionHeader.
  - **SelectField, TextareaField, FormGrid**: labelled controls, and fields side by side with their labels and inputs lined up. Input, Select and the typed inputs take `variant="cell"` for editing in a table.
  - Smaller: Button `inline`; Checkbox `hideLabel` and `indeterminate`; controlled Disclosure with a `badge`; StatGrid `minWidth` and Stat `xs`; SidePanel `width` and `subtitle`; ErrorAlert lists the problems `errorDetails` finds; SidebarShell `chrome="dark"`, `topBarStart` and a skip link; NavGroup `active`, `open` and `onOpenChange`.

  Size budgets: core.css 21 kB, styles 29 kB, JS 117 kB, package 1,140 / 290 kB, for the new components and the dictionary; the locales entry has its own (5 kB).

## 0.18.0

### Minor Changes

- 0eb1f25: Pieces for studio pages and editors:

  - **TileGroup**: a titled section inside one TileGrid (a full-width heading row with meta and actions). Groups share the grid, so one selection spans them. **TileGridSpacer** and **useTileColumns** help virtualise a grid (blank rows sized from the current column count).
  - **Menus and popovers open above everything.** Menu and Popover popups now portal out of the page (to the document, the nearest ThemeScope or the open dialog), at z-index 60 (--menu-z, --popover-z). A menu near an app rail no longer slides under it, and a menu in a lazy tile grid is no longer clipped. A Menu's `className` still reaches its popup (through a box-less layer); tokens set on other parents no longer do, so set them on :root, a ThemeScope or the className.
  - Tile ⋯ menu: a translucent dark disc behind the button, so it reads over any picture (--tile-menu-bg, --tile-menu-fg, --tile-menu-hover-bg).
  - A small Select (`size="sm"`) keeps room for its arrow.
  - **PageBar**: a slim, sticky page header with breadcrumbs, title, meta and actions over a blurred backdrop. It reaches the page's edges in RailShell and SidebarShell and leaves 16px below it.
  - **PanelSection**: a collapsible settings group with a chevron header, an `aside` slot, a one-line `summary` while folded, `defaultOpen`, controlled `open`, and `remember`.
  - Button: `xl` (56px) and `lg` (44px) sizes, a `success` variant (new --ok-strong token), and a `kbd` prop that shows the key that runs the button (pair it with useHotkey).

  Size budgets: core.css 17 kB, workspace.css 6.5 kB, JS 91 kB, styles 25.5 kB, package 950 / 240 kB, for the new components.

## 0.17.0

### Minor Changes

- 3f92eb2: - **Visual change:** Brand's mark (TopBar, CenteredShell, sign-in screens, docs) is now a plain circle in the accent colour instead of the old "P" logo.
  - **Action needed:** none

  **Brand** has a new mark: a circle in the theme's accent colour, themeable with `--brand-mark-bg` and `--brand-mark-fg`. The new `icon` prop puts an icon on the circle (`<Brand tag="id" icon={<IKey />} />`), sized and coloured to fit. Every existing prop works as before, so current uses need no change; `logo` still replaces the whole mark. `Logo` draws the same circle and takes `icon` too.

- 7c68b38: - **Visual change:** none (the docs site renders pixel for pixel the same, also with the three entries imported in reverse order)
  - **Action needed:** none. Optionally import `core.css` (plus `data.css` / `workspace.css` where used) instead of `styles.css`

  Opt-in stylesheets: `@pipeville/ui/core.css`, `@pipeville/ui/data.css` and `@pipeville/ui/workspace.css`. `styles.css` still has everything, so nothing changes for apps that keep it. An app that imports `core.css` instead ships less CSS: the Pipeville ID web app would go from 22.0 to 15.2 kB gzipped and adds `data.css` (charts, bars, meters, heatmap, timeline, JSON view, filter bar) or `workspace.css` (rail shell, tiles and selection, sortable lists, board, sliders and swatches, side and floating panels) only when it uses those components. Getting started lists which component needs which.

  Each stylesheet now has its own layer inside `@layer pipeville` (`pipeville.buttons`, `pipeville.tables`…), and every entry starts with the same layer order (`layers.css`), so the cascade is the same as before whichever entries an app imports, and in whatever order. Rules an app puts in `@layer pipeville` itself now beat the kit's (they used to depend on source order); unlayered rules win as before. The tree-row styles moved out of the JSON view's file into their own, so Table's tree rows work with `core.css` alone.

  The size check budgets each entry separately (core 16.5, data 5, workspace 6 kB gzipped; styles.css 25 kB).

- c68cd2b: **Visual change:** PageHeader actions are centred vertically (a SegmentedControl next to Buttons no longer stretches). RailShell's page area now stacks its blocks with `--main-gap` (20px), like SidebarShell; pages that added their own spacing may want to drop it.
  **Action needed:** none.

  More for studio apps:

  - **MenuRadioGroup, MenuRadioItem, MenuCheckboxItem**: choices inside a Menu with a check on the current one, in a fixed slot so labels line up.
  - **MenuItem `closeOnClick`** (false keeps the menu open) and **Menu `footer`**, a status line under the items for the result.
  - **`avatar`** on UserMenu, RailUserMenu and SidebarUserMenu, and **Avatar `src`** for a profile photo. With a photo the button is named after the person.
  - **ToolbarSeparator**: a thin upright line between groups of buttons.
  - **SortableList** and **arrayMove** in `@pipeville/ui/dnd`: a vertical list reordered by a grip, with a drop line and keyboard moves. New icon `IGrip`.
  - Size budgets raised: JS 89 kB gzipped, package 900 / 226 kB.

### Patch Changes

- c68cd2b: **Visual change:** dragging several selected tiles: the other selected tiles now leave the grid and ride along in the stack under the pointer (fanned out behind the grabbed tile, with the count), instead of staying in place dimmed. The grid closes their gaps, so the empty slot shows where they all land.
  **Action needed:** none. TileDragRender `state` has a new value, `carried`, for apps that render their own tiles.

  The migration guide page is no longer part of the docs site.

- 785ba38: - **Visual change:** a Bento in a flex or centred parent now lays out at full width instead of collapsing; switching an app's theme back now restores it.
  - **Action needed:** none

  Fix: changing UIProvider's `theme` at run time (or a ThemeScope's theme with `outer` values) now takes effect both ways. React keeps a hoisted theme stylesheet in `<head>` after it stops being rendered, so the old theme stayed in force and switching back lost to the newer sheet; the kit now turns stale theme sheets off. Fix: a Bento inside a flex row or a centred column no longer collapses to zero width (its container-query wrapper now fills its parent).

## 0.16.0

### Minor Changes

- 84b3167: **Visual change:** none for existing components (new components only)
  **Action needed:** none. To drag tiles, install `@dnd-kit/core` and `@dnd-kit/sortable` (optional peer dependencies) and import from `@pipeville/ui/dnd`.

  Support for studio apps:

  - **RailShell, RailItem, RailUserMenu**: a narrow rail of icons with one-word captions and count badges, extras and the account at the bottom; under 768px a bar along the bottom with the first places (`barItems`, default 4) and a More button that opens a sheet with the rest, the account and the extras. `--rail-*` tokens.
  - **TileGrid, Tile, TileMosaic, TileSizeSwitch, useTileSize**: a responsive grid of pictures with names, S/M/L sizes remembered per browser, corner slots for a select check, a menu and a status, and `lazy` for grids of hundreds. `--tile-*` tokens.
  - **useGridSelection, SelectionBar**: select tiles like files (Ctrl/⌘-click, Shift ranges, a dragged box, long press on touch, Ctrl/⌘ A, Escape). Only the tiles whose state changes re-render while the box is dragged.
  - **`@pipeville/ui/dnd`** (new entry): `useTileDrag` reorders tiles within a grid and carries the whole selection; `useDropTarget` and `DropZone` make a rail item, a tab or an area take dropped tiles; `DragArea` holds both.
  - **Slider, SliderRow, ControlRow, ChoiceChips, SwatchPicker, ColorWell**: dense controls for an editor's settings panel: a range with a number box (units, percentages), a labelled row with a reset to its default, one-of-a-few chips, colour swatches and the system colour picker.
  - **SidePanel, SidePanelLayout, FloatingPanel**: a panel beside the page or over the whole screen (F switches, Escape closes; full screen under 1024px) that narrows the page while open, and a small draggable window with no backdrop.
  - Size budgets raised (see scripts/check-size.mjs): JS 87 kB gzipped, package 880 / 220 kB.
  - Menu `placement="right-end"`. `UILink` takes a `ref` (passed to the app's link component).
  - legacy-classes.css leaves out stylesheets with no old class names in them (they only repeated styles.css).

### Patch Changes

- 182f385: **Visual change:** none
  **Action needed:** none (tests that find the UserMenu button by the exact name "Account menu" now see "Account menu: <initials>")

  UserMenu: the avatar button's accessible name is "Account menu: <initials>", so the visible initials are part of it (speech input users say what they see). Same fix as SidebarUserMenu in 0.15.0.

## 0.15.0

### Minor Changes

- d3d371e: **Visual change:** none
  **Action needed:** only if your app's markup or CSS uses the kit's class names directly. Rename them with the `pv-` prefix (`card` → `pv-card`, `row` → `pv-row`, `mono` → `pv-mono`, …), or import `@pipeville/ui/legacy-classes.css` after `styles.css` while you migrate. CSS that overrides a kit class (`.card { … }`) must use the new name; better, use the component tokens.

  Every class the kit renders and styles now starts with `pv-`. The old names were generic (`.in`, `.panel`, `.side`, `.row`), so an app's own rule for `.row` restyled the kit's rows, and the kit's `.row` styled the app's. The full list of renamed classes is in `scripts/legacy-classes.json`.

  `legacy-classes.css` repeats the kit's rules under the old names. It is opt-in, deprecated, and will be removed in a later minor.

- d3d371e: **Visual change:** none
  **Action needed:** only for TypeScript users of the renamed names below. Nothing breaks at runtime.

  Clearer names, and the sign-in service is no longer hard-coded:

  - **Component tokens are grouped by component.** `defineTheme({ components })` now types `--icon-btn-*` as `'icon-btn': { size, radius, fg, 'hover-bg', … }` (it was `icon: { 'btn-size', … }`), and the same for `section-head` and `admin-topbar`. The CSS variables are the same, so an old theme still works; TypeScript now asks for the new shape. The new `ComponentTokenGroups` type lists every component and its tokens.
  - **Light and dark helpers are named for what they do.** `src/theme.ts` is now `color-scheme.ts`: `useColorScheme`, `getColorScheme`, `applyColorScheme` and `SchemePreference`. The old names (`useTheme`, `getTheme`, `applyTheme`, `Theme`) still work and are marked deprecated, so they no longer get confused with `defineTheme` themes.
  - **UIProvider `identity`** names the sign-in service on AppSignIn, AppSignedOut, SignInButton and the "Signs in through …" line: `identity={{ name: 'Acme SSO', appId: 'sso', mark: <AcmeLogo /> }}`. The default is Pipeville ID, so Pipeville apps change nothing.

- d3d371e: **Visual change:** none
  **Action needed:** only if you call `usePopover()` for a panel that is not the kit's `Popover`: it no longer listens to the whole document itself, so close such a panel yourself (or render it in a `Popover`). Every kit Popover, and every suite app, is unaffected.

  One way to do floating panels, all on Base UI:

  - `Popover` closes itself through Base UI's dismissal (outside press, Escape, focus leaving), and reports it to the `usePopover()` that owns its anchor. `usePopover` no longer adds its own document `mousedown`/`keydown` listeners, so there is one dismissal system instead of two. A press or focus move onto the trigger isn't a dismissal, so toggling triggers keep working.
  - New `Popover` prop `onOpenChange`, for a Popover whose state doesn't come from `usePopover`.
  - `PopoverAnchor` hands its element to the Popover through context. The hidden marker is only used for a Popover inside an app's own `<div ref={anchor}>`.
  - `DatePicker` and `DateRangePicker` open on Base UI Popover instead of a hand-written portal, positioning, scroll/resize listeners and Escape handler (about 70 fewer lines). The behaviour is the same: below the trigger or above it when there's no room, focus on the current day, focus back on the trigger after a pick or Escape, and Escape closes only the calendar inside a Dialog.

- d3d371e: **Visual change:** none
  **Action needed:** none (additive). Small type change: `TableHead` no longer declares `style` as its own prop. It now comes with the other root props, so it works the same way.

  Every component now takes the props of its root element:

  - **Leaf components with one root element** (Alert, Empty, Pill, Avatar, Chip, IconTile, Stat, Meter, BarList, Timeline, the headers, TabNav, Pagination, TopBar, and about 70 more) accept `className` (merged with the kit's own), `style` (merged), `id`, `data-*`, `aria-*`, event handlers and `ref`, all on that element. Components that already spread props (Stack, Card, Text, Button…) now also type `ref` (React 19 passes it as a prop).
  - **Form controls** wrapped in a label (Switch, Checkbox, SearchInput) put `className` on the wrapper and everything else, `ref` included, on the input.
  - **Composite components** (shells, menus, dialogs, Brand, AppSwitcher) accept `className`. Where the root element is not the obvious one, the docs comment says where it goes (Table: the table inside its frame; Bento: the grid; PageHeader: the header row; DigitsInput: the group).
  - New `MenuItem` `disabled`.
  - `test/root-props.test.tsx` checks the rule for every leaf component, so new components follow it.

### Patch Changes

- 5b13190: **Visual change:** none
  **Action needed:** none (optional: give a Table of TreeRows the new `tree` prop)

  Accessibility fixes found by the new test suite (axe on every docs example, jsx-a11y lint):

  - `Table` takes `tree`: role `treegrid`, so TreeRows' `aria-level` and `aria-expanded` are valid. Without it
    the rows keep working as before.
  - `DigitsInput`: `aria-invalid` moves from the group to each digit box (a group can't be invalid). The
    red-border selector follows (`.digits .dg[aria-invalid='true']`); the group carries `data-invalid` for themes.
  - `Meter` with a `label` and no value is an image named "<label>: no reading" instead of a meter without a
    value.
  - `SkeletonRows` is a named `status` region (an `aria-label` needs a role).
  - `TimelineDay` stays a list item (a presentational `<li>` broke the list for screen readers).
  - `FilterTokens` no longer adds the same value twice when it is typed twice in one go.

- 6a2be56: **Visual change:** a highlighted Stat in a `cards` StatGrid shows again (its background was lost, leaving the text invisible); links inside running text (`p`, `li`, `dd`, `blockquote` anchors without a class) get a soft underline (`--prose-link-decoration`, `--prose-link-underline`); calendar days from the neighbouring months are blank (`--cal-outside-visibility: visible` brings them back); a selected calendar day uses dark text in dark mode; filter chip labels are slightly darker.
  **Action needed:** none

  Accessibility fixes from the browser check (axe on every docs page, light and dark):

  - Brand and AppBrand: visible words and the accessible name match (speech input).
  - SidebarUserMenu: the button's name is "Account menu: <name> <email>" instead of hiding the visible name.
  - Table and CodeBlock become a keyboard tab stop while their content overflows, so it can be scrolled without a mouse.

- d3d371e: **Visual change:** none
  **Action needed:** none

  Fixes from the code review:

  - `useFilters`: `set`, `remove`, `clear` and `load` now start from the filters in the store, not from the last render, so several changes in one handler all land (before, `set({ a }); set({ b })` lost `a`). The returned object keeps its identity while nothing changes.
  - `useSearch`: `results` is the same array while the items and the query are unchanged, so memoized children no longer re-render on every render.
  - `CopyButton`: the "Copied" timer is cleared when the button unmounts.
  - `downloadCsv`: cells with a carriage return are quoted, and text starting with `=`, `+`, `-` or `@` gets a leading `'` so spreadsheets don't run it as a formula. New `csvCell` and `toCsv` helpers expose the same escaping.
  - `localViewStore` ignores corrupted or hand-edited entries in localStorage instead of crashing the page.
  - AppShell's ⌘K uses `useHotkey`; one internal helper now handles localStorage for the theme, NavGroup, Disclosure and saved views.

  The JS size budget goes from 70 to 74 kB (gzip, summed per file): main was at 69.6 kB and the new internal helper modules add about 0.4 kB. Apps tree-shake, so what they ship barely changes.

- d3d371e: **Visual change:** none
  **Action needed:** none

  The stylesheets are split into one file per component group (`src/styles/components/*.css`, `src/styles/shells/*.css`), formatted with Prettier and checked with stylelint (`npm run lint` runs both; `npm run format` fixes). `styles.css` imports them in the same order, so the cascade is unchanged. The token reference now shows colours in lower case, as the stylesheets write them.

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
