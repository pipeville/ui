---
'@pipeville/ui': minor
---

Dusk is now monochrome and airier. The indigo, lavender and coral are gone: the accent, primary buttons, heatmaps and
main chart series are ink on soft greys, and only status colours and the later chart series carry a hue. Borders and
dividers are gone too, text is lighter (nothing above weight 500), and controls, cards, tables, dialogs and page
layouts have more room. Porcelain looks the same.

If your app extends `dusk`, check colours you matched to its old violet, and layouts that count on its control heights
(the default control is now 44px).

New tokens, for any theme: `--link-decoration` and `--link-underline` (underline links whose colour matches the text),
`--card-body-pad`, `--warn-border`, `--code-input-border`, `--code-input-bg`, `--kbd-border`, `--kbd-bg`,
`--brand-tag-border`, `--brand-tag-bg`, `--step-mark-border`, `--step-mark-bg`, `--alt-bg` and `--file-bg`.
