---
'@pipeville/ui': minor
---

- **Visual change:** none (the docs site renders pixel for pixel the same, also with the three entries imported in reverse order)
- **Action needed:** none. Optionally import `core.css` (plus `data.css` / `workspace.css` where used) instead of `styles.css`

Opt-in stylesheets: `@pipeville/ui/core.css`, `@pipeville/ui/data.css` and `@pipeville/ui/workspace.css`. `styles.css` still has everything, so nothing changes for apps that keep it. An app that imports `core.css` instead ships less CSS: the Pipeville ID web app would go from 22.0 to 15.2 kB gzipped and adds `data.css` (charts, bars, meters, heatmap, timeline, JSON view, filter bar) or `workspace.css` (rail shell, tiles and selection, sortable lists, board, sliders and swatches, side and floating panels) only when it uses those components. Getting started lists which component needs which.

Each stylesheet now has its own layer inside `@layer pipeville` (`pipeville.buttons`, `pipeville.tables`…), and every entry starts with the same layer order (`layers.css`), so the cascade is the same as before whichever entries an app imports, and in whatever order. Rules an app puts in `@layer pipeville` itself now beat the kit's (they used to depend on source order); unlayered rules win as before. The tree-row styles moved out of the JSON view's file into their own, so Table's tree rows work with `core.css` alone.

The size check budgets each entry separately (core 16.5, data 5, workspace 6 kB gzipped; styles.css 25 kB).
