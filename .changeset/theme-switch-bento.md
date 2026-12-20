---
'@pipeville/ui': patch
---

- **Visual change:** a Bento in a flex or centred parent now lays out at full width instead of collapsing; switching an app's theme back now restores it.
- **Action needed:** none

Fix: changing UIProvider's `theme` at run time (or a ThemeScope's theme with `outer` values) now takes effect both ways. React keeps a hoisted theme stylesheet in `<head>` after it stops being rendered, so the old theme stayed in force and switching back lost to the newer sheet; the kit now turns stale theme sheets off. Fix: a Bento inside a flex row or a centred column no longer collapses to zero width (its container-query wrapper now fills its parent).
