---
'@pipeville/ui': minor
---

- **Visual change:** Brand's mark (TopBar, CenteredShell, sign-in screens, docs) is now a plain circle in the accent colour instead of the old "P" logo.
- **Action needed:** none

**Brand** has a new mark: a circle in the theme's accent colour, themeable with `--brand-mark-bg` and `--brand-mark-fg`. The new `icon` prop puts an icon on the circle (`<Brand tag="id" icon={<IKey />} />`), sized and coloured to fit. Every existing prop works as before, so current uses need no change; `logo` still replaces the whole mark. `Logo` draws the same circle and takes `icon` too.
