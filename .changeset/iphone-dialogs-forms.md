---
'@pipeville/ui': minor
---

**Visual change:** `Grid` folds into one column under 640px for custom `columns` too, such as `"2fr 1fr"`. Before, only a number folded. `auto-fit` and `auto-fill` columns still wrap by themselves.
**Action needed:** Add `keep` to a Grid with custom `columns` that should stay side by side on phones, such as `"auto 1fr"`.

On iPhones:

- A tall Dialog, ConfirmDialog, FormDialog or CommandPalette fits the visible screen, so its buttons stay in reach. Before, its end was behind the browser's toolbar.
- Native date and time inputs (`<Field type="date">`) keep to their column, with the value centred vertically.

Remove your own fixes for these, if you have any.
