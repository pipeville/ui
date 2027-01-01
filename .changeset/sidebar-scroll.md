---
'@pipeville/ui': patch
---

**Visual change:** SidebarShell and AppShell: a menu taller than the screen scrolls between the search and the account menu, in the sidebar and in the mobile drawer. Before, the search was squashed and the last entries and the account menu were out of reach. Menus that fit look the same.
**Action needed:** None. Remove your own fix for this, if you have one. If your theme's `--side-pad` has sides under 14px, set the new `--side-bleed` token to the same width.

On a window under 400px high, such as a phone on its side, the whole sidebar scrolls. The drawer now follows the visible height of the screen on phones, so the browser's bars don't cover its bottom.
