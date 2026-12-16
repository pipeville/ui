---
'@pipeville/ui': minor
---

Popover is positioned by Base UI against its anchor: it flips above when there is no room below, shifts to stay on screen, shrinks and scrolls to the available height, takes focus when it opens and returns it to the trigger when it closes. The API is unchanged (`usePopover` still owns open and close). New `--popover-*` component tokens. The `.popover-end` class is gone; `align="end"` is handled by positioning.
