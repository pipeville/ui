---
"@pipeville/ui": minor
---

Theming API.

- `defineTheme({ tokens, components, vars, extends, scheme })`: typed against every kit token (a typo fails to compile). Light/dark pairs are written as `light-dark()`.
- `UIProvider theme={…}` applies a theme to the whole app; `ThemeScope` applies a theme or a scheme (`scheme="dark"`) to one subtree, and dialogs and tooltips opened inside portal into it.
- `readToken(name, el?)` resolves a token as an element sees it; `TOKENS` is the generated token reference (`npm run gen:tokens`, checked in CI).
- Colours are now `light-dark(light, dark)`, declared on `:root` and on every `[data-theme]` element, so `data-theme="dark"` on any element makes that subtree dark. The dark blocks are gone from tokens.css.
- All kit CSS (except fonts) now lives in `@layer pipeville`: any unlayered app rule wins over the kit regardless of specificity. App rules that used to lose to a more specific kit rule now apply; check app CSS that restyles kit classes.
- Chart tokens that pointed at semantic tokens (`--chart-grid`, `--chart-axis`, `--chart-tick`, `--chart-empty`, `--chart-dot-ring`) became fallback tokens, like the component tokens in 0.7.0.
- Docs: Theming guide, Token reference and Theme inspector pages.
