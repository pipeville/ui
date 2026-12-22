---
'@pipeville/ui': minor
---

**Visual change:** `Text` and `TextLink` show `weight="semibold"` and `weight="regular"` again: 0.22.0 removed the two classes behind them by mistake. The StatusBars tooltip wraps a long note (up to 320px wide) and stays between the ends of the bars. A chart's data table scrolls in its own frame past 360px (`--chart-table-max-height`).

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
