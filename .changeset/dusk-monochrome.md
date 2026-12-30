---
'@pipeville/ui': minor
---

**Visual change:** Dusk is monochrome and airier everywhere: ink on soft greys, no borders or dividers, lighter text, more room. Porcelain looks the same.

**Action needed:** none for most apps. If your app extends `dusk`, check colours matched to its old violet and layouts that count on its control heights (default 40px to 44px).

Only status colours and the later chart series still carry a hue. No text is above weight 500.

New tokens, for any theme: `--link-decoration` and `--link-underline` (underline links whose colour matches the text),
`--card-body-pad`, `--warn-border`, `--code-input-border`, `--code-input-bg`, `--kbd-border`, `--kbd-bg`,
`--brand-tag-border`, `--brand-tag-bg`, `--step-mark-border`, `--step-mark-bg`, `--alt-bg` and `--file-bg`.
