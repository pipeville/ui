---
"@pipeville/ui": minor
---

Component tokens for every static component: form controls (`--control-*`, `--input-*`, `--label-*`, `--check-*`), buttons (`--btn-*` per variant, `--icon-btn-*`), chips, pills, avatars, cards, key-value rows, panels, empty states, switches, tables and the shells (`--auth-*`, `--topbar-*`, `--side-*`, `--nav-*`, `--main-*`, `--page-*`, `--settings-*`). Defaults match the previous look pixel for pixel.

Tokens whose default points at a semantic token (for example `--card-bg` → `--surface`) are no longer declared on `:root`; the default sits in the `var()` fallback instead. Overriding a semantic token on any subtree (`--surface`, `--accent`, ...) now reaches every component inside it, and component tokens can be set on `:root`, any parent or the element itself. This also applies to the dialog, menu, popover, segmented control, toast, tooltip, calendar and board tokens. Narrow boards use `--board-col-width-narrow` (default 85%).

Buttons carry `data-pv="button"`, `data-variant` and `data-size`; icon buttons carry `data-pv="icon-button"`.
