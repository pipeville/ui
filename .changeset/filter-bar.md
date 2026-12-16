---
'@pipeville/ui': minor
---

**Visual change:** none in existing components.
**Action needed:** none.

Filter bar kit. `useFilters(schema)` keeps typed filter state in the URL (`filter.text/one/many/bool/range`, `urlFilterStore`, `memoryFilterStore`, or your router through a `FilterStore`), with `set`, `remove`, `clear`, `isFiltered`, `active` and `count`. Components: `FilterBar` (search, inline filters, More filters, actions, chips; folds into one Filters button under 600px of its own width), `FilterSearch` (debounced), `FilterSelect` (one or many, searchable), `FilterSegment`, `FilterDateRange` (preset ids such as `last-7-days` stay relative in links; `resolveRange`, `rangeValue`, `filterRangePresets`), `FilterToggle`, `FilterTokens`, `AddFilter`, `ActiveFilters` with `filterChips`, and `FilterEmpty`. Tokens `--fbar-*`, `--ftrig-*`, `--fpanel-*`, `--fchip-*`, `--ftoggle-*`, `--fadd-*`, styled for Porcelain and Dusk.
