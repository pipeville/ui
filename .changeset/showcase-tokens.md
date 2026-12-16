---
"@pipeville/ui": minor
---

More component tokens, found by theming nine very different widgets with tokens alone:

- Heading: `--heading-font`, `-weight`, `-style`, `-tracking`, `-transform`, `-leading`, `-color`, `--heading-{xl,lg,md,sm,xs}-size`.
- Eyebrow: `--eyebrow-font`, `-size`, `-color`, `-transform`, `-tracking`, `-weight`.
- Stat: `--stat-label-size`, `--stat-label-color`, `--stat-value-font`, `-weight`, `-tracking`, `-color`.
- Button: `--btn-font`, `--btn-transform`, `--btn-tracking`, `--btn-shadow`, `--btn-border-width`.
- Card: `--card-border-width`, `--card-shadow`. Alert: `--alert-radius`, `--alert-pad`.
- ThemeScope now re-applies `font-family: var(--font-sans)` and `color: var(--text)`, so a scope's `--font-sans` and `--text` reach plain text inside it.

Defaults are unchanged (every docs page is pixel-identical). The docs show a Showcase of nine themed widgets on the Theming page, and take their version from package.json.
