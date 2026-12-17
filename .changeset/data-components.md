---
'@pipeville/ui': minor
---

**Visual change:** none in existing components.
**Action needed:** none. Apps can replace their own copies with these as they move to the kit.

Data components moved in from the apps: `BarList` (ranked rows with proportional bars, clickable to filter), `Meter` and `MeterStat` (usage bars with ok/warn/bad tones; `meterTone`), `StackedBar` (shares of a whole with a legend), `Heatmap` (cells on the theme ramp with a Fewer/More key), `Timeline` with `TimelineItem` and `TimelineDay` (activity feeds, history with a rail), and `Swatch`. All are tokenised (`--barlist-*`, `--meter-*`, `--stacked-*`, `--heat-*`, `--tl-*`, `--swatch-*`) and their classes carry a `pv-` prefix so they can't clash with the apps' own `.meter`, `.heat-*` or `.bar-list` CSS while they migrate.

Package size budgets raised again (unpacked 540 → 600 kB, tarball 145 → 160 kB). That is npm storage; apps tree-shake the JS and only load what they import.

Also: `JsonView` (payloads as readable fields, collapsible groups, `raw` toggle; `humanKey`), `QueryView` (loading, error with retry, empty and data states of a query in one component; takes a TanStack Query result), and `Disclosure` gains `remember` (keeps its open state in localStorage) and `onToggle`.

Also: `TreeRows` (nested, expandable rows inside a Table), `Empty` gains `size` ('sm' inline, 'lg' whole page), and saved filter views: `useSavedViews(filters, key)` with the `SavedViews` menu (localStorage by default, or your API through a `ViewStore`); `useFilters` now returns `query` and `load(query)`.
