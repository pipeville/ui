---
'@pipeville/ui': minor
---

**Visual change:** none for existing screens, except: a date picker's shortcuts, a table's select-all and similar built-in texts can now be translated (English stays the default), and printing hides the shell's navigation and page actions.

**Action needed:** a Field's `className` now goes on the whole field (label, input, hint), as on every other form component. If you used it to style the input, use `inputClass`, or the new `size` and `mono`. If you target `.nav-group-label`, it is now `.pv-nav-group-label`.

For apps with many forms, tables and amounts, and for apps in another language:

- **Translations.** Every word the kit writes itself is in one dictionary: pass `messages` (any part of it) to UIProvider. Polish is ready in the new entry `@pipeville/ui/locales`. `locale` on UIProvider sets how dates and numbers are written and read. `useMessages` and `useLocale` give both to your own components.
- **Combobox** and ComboboxField: pick one of many by typing, without accents and in any word order, with groups, recent picks (the app keeps them), actions, and search on the server.
- **DateInput, NumberInput** and their Fields: typed dates and amounts, read in the locale's own format. Text that can't be read, or could mean two things, stays in the field with a message and never becomes a value. `parseDateInput`, `formatDateInput` and `parseNumber` do the same for pasted rows.
- **PeriodPicker** (month, quarter, year) with `periodOf`, `periodRange`, `shiftPeriod`, `formatPeriod`.
- **Table**: rows with `onClick` that work from the keyboard, `selected` and `total` rows, `align` for whole columns, `stickyHead`, and TableSelectAll / TableSelectCell on useGridSelection.
- **Drawer**: a modal panel for one record. `beforeClose` on Drawer and Dialog can keep them open while changes are unsaved.
- **FileButton, FileDrop** and `formatFileSize`. **Stepper** for a process in order. **InfoHint** for a short explanation, also as `info` on Field and SectionHeader.
- **SelectField, TextareaField, FormGrid**: labelled controls, and fields side by side with their labels and inputs lined up. Input, Select and the typed inputs take `variant="cell"` for editing in a table.
- Smaller: Button `inline`; Checkbox `hideLabel` and `indeterminate`; controlled Disclosure with a `badge`; StatGrid `minWidth` and Stat `xs`; SidePanel `width` and `subtitle`; ErrorAlert lists the problems `errorDetails` finds; SidebarShell `chrome="dark"`, `topBarStart` and a skip link; NavGroup `active`, `open` and `onOpenChange`.

Size budgets: core.css 21 kB, styles 29 kB, JS 117 kB, package 1,140 / 290 kB, for the new components and the dictionary; the locales entry has its own (5 kB).
