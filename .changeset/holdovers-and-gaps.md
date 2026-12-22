---
'@pipeville/ui': minor
---

**Visual change:** yes, small ones: styles that lost to weaker ones now apply (list below), and file sizes read "120 bytes" and "21.7 GB".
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
