---
'@pipeville/ui': minor
---

**Visual change:** none; every new token defaults to today's look.
**Action needed:** none.

One-line theme knobs: `--font-display` (headings, page titles, stat numbers), `--label-font` / `--label-transform` / `--label-tracking` (form labels, stat labels, eyebrows), and `--focus-width` / `--focus-color` / `--focus-offset` (the focus ring everywhere). `--control-radius` (buttons, inputs, filter triggers apart from card radii) is now documented on the Theming page.

`useAction(fn, feedback?)` can toast: `{ success: 'Deleted', error: true }` (success text or a function of the result; `error: true` shows the error message, or give your own text). Off unless asked, so existing calls that already toast or show ErrorAlert don't double up.
