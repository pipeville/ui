---
'@pipeville/ui': minor
---

**Visual change:** none in existing components.
**Action needed:** none.

Filter bar kit. `useFilters(schema)` keeps typed filter state in the URL (`filter.text/one/many/bool/range`, `urlFilterStore`, `memoryFilterStore`, or your router through a `FilterStore`), with `set`, `remove`, `clear`, `isFiltered`, `active` and `count`. Components: `FilterBar` (search, inline filters, More filters, actions, chips; folds into one Filters button under 600px of its own width), `FilterSearch` (debounced), `FilterSelect` (one or many, searchable), `FilterSegment`, `FilterDateRange` (preset ids such as `last-7-days` stay relative in links; `resolveRange`, `rangeValue`, `filterRangePresets`), `FilterToggle`, `FilterTokens`, `AddFilter`, `ActiveFilters` with `filterChips`, and `FilterEmpty`. Tokens `--fbar-*`, `--ftrig-*`, `--fpanel-*`, `--fchip-*`, `--ftoggle-*`, `--fadd-*`, styled for Porcelain and Dusk.

Size budgets raised (scripts/check-size.mjs): unpacked 480 → 540 kB, tarball 130 → 145 kB, JS gzipped 62 → 70 kB. The filter kit takes the package to 484 kB unpacked and 61 kB of gzipped JS; the rest is room for the components v0.7 moves into the kit.
