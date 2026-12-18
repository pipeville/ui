---
'@pipeville/ui': minor
---

**Visual change:** none
**Action needed:** only if your app's markup or CSS uses the kit's class names directly. Rename them with the `pv-` prefix (`card` → `pv-card`, `row` → `pv-row`, `mono` → `pv-mono`, …), or import `@pipeville/ui/legacy-classes.css` after `styles.css` while you migrate. CSS that overrides a kit class (`.card { … }`) must use the new name; better, use the component tokens.

Every class the kit renders and styles now starts with `pv-`. The old names were generic (`.in`, `.panel`, `.side`, `.row`), so an app's own rule for `.row` restyled the kit's rows, and the kit's `.row` styled the app's. The full list of renamed classes is in `scripts/legacy-classes.json`.

`legacy-classes.css` repeats the kit's rules under the old names. It is opt-in, deprecated, and will be removed in a later minor.
