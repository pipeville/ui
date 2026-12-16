---
'@pipeville/ui': minor
---

**Visual change:** none with no theme set. Apps whose theme changes card tokens now see them on StatGrid boxes too (stats follow `--card-bg`, `--card-border`, `--card-border-width`, `--card-radius`, `--card-shadow` unless `--stats-*` is set), and chart tooltips follow `--popover-bg` / `--popover-border`.
**Action needed:** none.

Two built-in themes. The kit's own look is now named **Porcelain**, and **Dusk** is a second complete theme in light and dark: indigo and lavender with coral alerts, Manrope, pill-shaped buttons and segmented controls, cards and tables without borders. Exports `porcelain`, `dusk` and `themes` (from `@pipeville/ui` and `@pipeville/ui/theme`); start your own theme from either with `defineTheme({ extends: dusk })`. `fonts.css` now also carries Manrope (only downloaded when used). New tokens: `--stats-bg`, `--stats-border`, `--stats-border-width`, `--stats-radius`, `--stats-shadow`, `--chart-tip-bg`, `--chart-tip-border`, `--chart-tip-radius`, `--chart-tip-shadow`, and `--seg-sm-*` (the small segmented control no longer overwrites a theme's `--seg-*` values). The docs site has a Porcelain/Dusk switch.
