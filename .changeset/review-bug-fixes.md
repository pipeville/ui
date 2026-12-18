---
'@pipeville/ui': patch
---

**Visual change:** none
**Action needed:** none

Fixes from the code review:

- `useFilters`: `set`, `remove`, `clear` and `load` now start from the filters in the store, not from the last render, so several changes in one handler all land (before, `set({ a }); set({ b })` lost `a`). The returned object keeps its identity while nothing changes.
- `useSearch`: `results` is the same array while the items and the query are unchanged, so memoized children no longer re-render on every render.
- `CopyButton`: the "Copied" timer is cleared when the button unmounts.
- `downloadCsv`: cells with a carriage return are quoted, and text starting with `=`, `+`, `-` or `@` gets a leading `'` so spreadsheets don't run it as a formula. New `csvCell` and `toCsv` helpers expose the same escaping.
- `localViewStore` ignores corrupted or hand-edited entries in localStorage instead of crashing the page.
- AppShell's ⌘K uses `useHotkey`; one internal helper now handles localStorage for the theme, NavGroup, Disclosure and saved views.

The JS size budget goes from 70 to 74 kB (gzip, summed per file): main was at 69.6 kB and the new internal helper modules add about 0.4 kB. Apps tree-shake, so what they ship barely changes.
