---
'@pipeville/ui': patch
---

The published build is now real ESM: every relative import carries its `.js` extension, so Node and bundlers without extension guessing can load it. Packaging is checked with publint and Are the Types Wrong on every PR, and the kit has its first component tests (Dialog, Calendar, DatePicker inside a Dialog, ActionMenu, SegmentedControl, Board) running in jsdom with Testing Library.
