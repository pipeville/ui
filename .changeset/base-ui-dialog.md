---
'@pipeville/ui': minor
---

Dialog, ConfirmDialog and CommandPalette now sit on Base UI's Dialog: proper focus trap, inert page behind, focus returned to where it was, page scroll lock, and Escape/backdrop dismissal handled in one place. Props are unchanged. Date pickers opened inside a dialog now render inside it, so they stay in its focus trap. New component tokens (`--dialog-*`, declared with zero specificity on `:root`) cover size, surface, backdrop, spacing, title and entry animation; parts carry `data-pv` and `data-part`. CommandPalette's options now have ids and the input sets `aria-activedescendant`.
