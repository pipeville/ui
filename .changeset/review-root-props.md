---
'@pipeville/ui': minor
---

**Visual change:** none
**Action needed:** none (additive). Small type change: `TableHead` no longer declares `style` as its own prop. It now comes with the other root props, so it works the same way.

Every component now takes the props of its root element:

- **Leaf components with one root element** (Alert, Empty, Pill, Avatar, Chip, IconTile, Stat, Meter, BarList, Timeline, the headers, TabNav, Pagination, TopBar, and about 70 more) accept `className` (merged with the kit's own), `style` (merged), `id`, `data-*`, `aria-*`, event handlers and `ref`, all on that element. Components that already spread props (Stack, Card, Text, Button…) now also type `ref` (React 19 passes it as a prop).
- **Form controls** wrapped in a label (Switch, Checkbox, SearchInput) put `className` on the wrapper and everything else, `ref` included, on the input.
- **Composite components** (shells, menus, dialogs, Brand, AppSwitcher) accept `className`. Where the root element is not the obvious one, the docs comment says where it goes (Table: the table inside its frame; Bento: the grid; PageHeader: the header row; DigitsInput: the group).
- New `MenuItem` `disabled`.
- `test/root-props.test.tsx` checks the rule for every leaf component, so new components follow it.
