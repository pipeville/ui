---
'@pipeville/ui': minor
---

**Visual change:** Tables with `auto`, `max-content`, `min-content` or `fit-content()` in `columns` now size those columns by the widest cell over all rows, so the rows line up; before, every row sized its own. The name of a folding TableGroup starts at the left when it wraps. In Polish, a date outside its limits reads "Wpisz … lub później" and "Wpisz … lub wcześniej".
**Action needed:** None. An app with its own `messages` in another language should add `timePattern`, `invalidTime` and `invalidDateTime`.

New:

- `Table`: `stack` shows each row as a block, with the headings in front of the cells, while the columns don't fit the frame. Every column stays, also with inputs in the cells. Tokens: `--table-stack-gap`, `--table-stack-label`.
- `TableHead`: `sortable`, `sort` and `onSortChange` turn headings into sort buttons. The app sorts the rows.
- `TimeInput`, `TimeField`, `DateTimeInput`, `DateTimeField`: typed times, with a calendar for the date and an optional `timeZone`.
- `@pipeville/ui/auth-css`: the styles of a sign-in page as one string, for HTML a server renders without React.
- `NumberInput`, `NumberField`: `onType` reports the number on every keystroke, for a total or a check that follows the typing. `onChange` still waits until the field is left.
- `Calendar`: `openOn` is the day it opens on while nothing is chosen.

Fixed:

- `DateInput`, `DateTimeInput`: the calendar of an empty field opens on `referenceDate`.
- `Combobox`: typing in a closed field no longer loses the first letter.

Size budgets go up for the above: `styles.css` to 31 kB, `core.css` to 22 kB and the JavaScript to 137 kB (gzip), the package to 1,185 kB unpacked. `auth-css` gets its own, 8.5 kB.
