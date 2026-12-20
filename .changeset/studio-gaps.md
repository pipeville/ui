---
'@pipeville/ui': minor
---

**Visual change:** PageHeader actions are centred vertically (a SegmentedControl next to Buttons no longer stretches). RailShell's page area now stacks its blocks with `--main-gap` (20px), like SidebarShell; pages that added their own spacing may want to drop it.
**Action needed:** none.

More for studio apps:

- **MenuRadioGroup, MenuRadioItem, MenuCheckboxItem**: choices inside a Menu with a check on the current one, in a fixed slot so labels line up.
- **MenuItem `closeOnClick`** (false keeps the menu open) and **Menu `footer`**, a status line under the items for the result.
- **`avatar`** on UserMenu, RailUserMenu and SidebarUserMenu, and **Avatar `src`** for a profile photo. With a photo the button is named after the person.
- **ToolbarSeparator**: a thin upright line between groups of buttons.
- **SortableList** and **arrayMove** in `@pipeville/ui/dnd`: a vertical list reordered by a grip, with a drop line and keyboard moves. New icon `IGrip`.
- Size budgets raised: JS 89 kB gzipped, package 900 / 226 kB.
