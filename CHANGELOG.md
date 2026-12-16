# @pipeville/ui

## 0.5.0

### Minor Changes

- 612013a: Dialog, ConfirmDialog and CommandPalette now sit on Base UI's Dialog: proper focus trap, inert page behind, focus returned to where it was, page scroll lock, and Escape/backdrop dismissal handled in one place. Props are unchanged. Date pickers opened inside a dialog now render inside it, so they stay in its focus trap. New component tokens (`--dialog-*`, declared with zero specificity on `:root`) cover size, surface, backdrop, spacing, title and entry animation; parts carry `data-pv` and `data-part`. CommandPalette's options now have ids and the input sets `aria-activedescendant`.
- 482659d: Calendar, DatePicker and DateRangePicker (single dates and ranges, one or two months, shortcuts), date helpers, and Board (columns of cards with drag and drop). The kit is developed and published from szydlovski/pipeville-ui again.

### Patch Changes

- 0d678b3: The published build is now real ESM: every relative import carries its `.js` extension, so Node and bundlers without extension guessing can load it. Packaging is checked with publint and Are the Types Wrong on every PR, and the kit has its first component tests (Dialog, Calendar, DatePicker inside a Dialog, ActionMenu, SegmentedControl, Board) running in jsdom with Testing Library.
