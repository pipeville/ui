---
'@pipeville/ui': minor
---

**Visual change:** none for existing views. New series colour tokens (`--series-1` … `--series-6`) only colour the new charts.
**Action needed:** none. To use the charts, `npm install recharts` (an optional peer dependency) and import from `@pipeville/ui/charts`.

Charts in the kit: a new `@pipeville/ui/charts` entry with `BarChart` (grouped, stacked or overlap), `LineChart` (time scale, gaps, low–high band, markers), `AreaChart` (overlapping or stacked) and `PieChart` (donut or pie with a legend of values and shares), on recharts. Every chart follows the theme: series colours, axes, grid, tooltip, bar radius and gap, line width and fills are tokens, and Dusk sets its own (violet first). Each adds a legend for two or more series, a tooltip on every bar or point, round axis ticks (`valueTicks`, `timeTicks`) and, with `table`, a "Show as table" text alternative.

The size check now budgets the charts entry on its own (9 kB gzipped; 6 kB today) apart from the rest of the JS. The docs' old "Charts" page is now "Chart pieces".
