---
"@pipeville/ui": minor
---

**Visual change:** none for existing screens, except that a QueryView inside a Table draws its loading, error and empty states as table rows, and FileDrop writes sizes from a gigabyte up in GB and TB.
**Action needed:** none. If a CodeBlock has its own CopyButton beside it, `copy` replaces the pair.

New components:

- **RelativeTime**, with `formatRelativeTime` and `formatDuration`: "3 min ago", "yesterday", "in 2 hr", "2m 5s". It keeps itself current, shows the exact time on hover and speaks the app's language.
- **FormDialog**: a dialog with a form. Enter submits, the button is busy, it closes when `onSubmit` is done and shows what it throws. With the new `fieldErrors` on UIProvider, a refused form puts each message under its field.
- **MultiCombobox** and **MultiComboboxField**: pick several of many by typing, each pick a chip in the field.
- **SwitchField**: a switch with a visible label and hint.
- **CopyField**: a read-only value with a copy button in it.
- **TableExpandRow**, **TableGroup**, **TableFullRow** and **TableSkeleton**: rows that open to show more, rows under a heading, one cell across every column, and placeholder rows in the table's own columns.
- **StatusBars**: one bar per day, check or run, coloured by how it went.
- **Delta**: the change against the period before, with `better="lower"` for errors and load times.
- **LoadMore** and **PrevNext**: the end of a list without page numbers.

New props:

- **Field** and **Input**: `start` and `end` put a prefix, an icon, a unit or a button inside the box.
- **Stat**: `loading`.
- **CodeBlock**: `copy` and `copyLabel`. **CopyButton** `value` may be a function.
- **DateRangePicker** and **FilterDateRange**: `steppers`. FilterDateRange also takes `min` and `max`. `shiftRange` moves a range by its own length.
- **AppLogo**: `size="sm"`, an `icon` in place of the letters, and a fallback when the logo doesn't load.
- **TabNav** items: `render`, for a router link that takes more than an address.
- **Switch**: `label` is optional, for a switch that a `<label>` points at.
- `downloadFile` saves text or a Blob. `formatFileSize` goes up to TB and takes `{ binary: true }`.

Size budgets: styles 30 kB, data.css 5.2 kB, JS 128 kB, package 1,220 / 315 kB, for the new components. core.css grew by 1 kB, inside its budget; an app ships the script of the components it imports only.
