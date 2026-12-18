---
'@pipeville/ui': patch
---

**Visual change:** none
**Action needed:** none (optional: give a Table of TreeRows the new `tree` prop)

Accessibility fixes found by the new test suite (axe on every docs example, jsx-a11y lint):

- `Table` takes `tree`: role `treegrid`, so TreeRows' `aria-level` and `aria-expanded` are valid. Without it
  the rows keep working as before.
- `DigitsInput`: `aria-invalid` moves from the group to each digit box (a group can't be invalid). The
  red-border selector follows (`.digits .dg[aria-invalid='true']`); the group carries `data-invalid` for themes.
- `Meter` with a `label` and no value is an image named "<label>: no reading" instead of a meter without a
  value.
- `SkeletonRows` is a named `status` region (an `aria-label` needs a role).
- `TimelineDay` stays a list item (a presentational `<li>` broke the list for screen readers).
- `FilterTokens` no longer adds the same value twice when it is typed twice in one go.
