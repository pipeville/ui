---
'@pipeville/ui': patch
---

**Visual change:** dragging several selected tiles: the other selected tiles now leave the grid and ride along in the stack under the pointer (fanned out behind the grabbed tile, with the count), instead of staying in place dimmed. The grid closes their gaps, so the empty slot shows where they all land.
**Action needed:** none. TileDragRender `state` has a new value, `carried`, for apps that render their own tiles.

The migration guide page is no longer part of the docs site.
