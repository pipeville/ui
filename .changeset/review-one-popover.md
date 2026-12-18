---
'@pipeville/ui': minor
---

**Visual change:** none
**Action needed:** only if you call `usePopover()` for a panel that is not the kit's `Popover`: it no longer listens to the whole document itself, so close such a panel yourself (or render it in a `Popover`). Every kit Popover, and every suite app, is unaffected.

One way to do floating panels, all on Base UI:

- `Popover` closes itself through Base UI's dismissal (outside press, Escape, focus leaving), and reports it to the `usePopover()` that owns its anchor. `usePopover` no longer adds its own document `mousedown`/`keydown` listeners, so there is one dismissal system instead of two. A press or focus move onto the trigger isn't a dismissal, so toggling triggers keep working.
- New `Popover` prop `onOpenChange`, for a Popover whose state doesn't come from `usePopover`.
- `PopoverAnchor` hands its element to the Popover through context. The hidden marker is only used for a Popover inside an app's own `<div ref={anchor}>`.
- `DatePicker` and `DateRangePicker` open on Base UI Popover instead of a hand-written portal, positioning, scroll/resize listeners and Escape handler (about 70 fewer lines). The behaviour is the same: below the trigger or above it when there's no room, focus on the current day, focus back on the trigger after a pick or Escape, and Escape closes only the calendar inside a Dialog.
