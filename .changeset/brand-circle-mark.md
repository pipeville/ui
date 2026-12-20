---
'@pipeville/ui': minor
---

**Brand** has a new mark: a plain circle in the theme's accent colour (themeable with `--brand-mark-bg` / `--brand-mark-fg`) instead of the old "P" logo. The new `icon` prop puts an icon on the circle (`<Brand tag="id" icon={<IKey />} />`), sized and coloured to fit. Every existing prop works as before, so current uses need no change; `logo` still replaces the whole mark. `Logo` itself draws the same circle and takes `icon` too.
