---
'@pipeville/ui': minor
---

**Visual change:** none, except a skip link in RailShell that shows when it gets keyboard focus.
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
