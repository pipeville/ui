---
'@pipeville/ui': minor
---

PageBar and PanelSection fixes:

- PageBar wraps: when the actions don't fit beside the title (a SidePanel open beside the page), they move to a second line instead of running over the breadcrumbs and title.
- PageBar inside SidePanelLayout keeps the 16px below it (the layout sets `--page-bar-gap: 0`, since it adds no gap of its own).
- PageBar `title` is optional. A new `lead` slot holds tabs or another control after the title or in its place, and `label` names a page without a visible title (a visually hidden h1).
- PanelSection's body indent is a token, `--panel-section-indent` (default 22px), for narrow editor columns.
