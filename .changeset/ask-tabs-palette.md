---
'@pipeville/ui': minor
---

**Visual change:** none
**Action needed:** None. An app with its own `messages` in another language should add `keyboardShortcuts`, `showShortcuts` and `resizePane`.

New:

- `confirmDialog` and `promptDialog` ask a question from any code, also outside React, and give the answer as a promise. UIProvider draws them, over the dialog that is open if there is one.
- `Tabs`: underlined tabs that switch what is shown in place.
- `RadioCards`: a choice of a few options with a line of explanation each.
- `Textarea`, `TextareaField`: `grow` makes the field as high as its text, up to `maxRows`.
- `ShortcutSheet`: a list of the page's shortcuts, opened by "?". `useHotkey` takes a `label` and a `group` for it.
- `Prose`: the kit's look for written text, and for the editable element of a rich text editor.
- `IconButton`: `pressed` makes it a toggle.
- `CommandPalette`: `onQuery` leaves the search to your server. Items take `group`, `detail`, `picture`, `status` and `id`; `groupNotes` puts a line under a group.
- `SplitPane`: two parts with a bar between them to drag.

Size budgets go up for the above: `styles.css` to 32 kB, `core.css` to 23 kB and the JavaScript to 143 kB (gzip), the package to 1,225 kB unpacked.
