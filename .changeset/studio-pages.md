---
'@pipeville/ui': minor
---

Pieces for studio pages and editors:

- **TileGroup**: a titled section inside one TileGrid (a full-width heading row with meta and actions). Groups share the grid, so one selection spans them. **TileGridSpacer** and **useTileColumns** help virtualise a grid (blank rows sized from the current column count).
- **Menus and popovers open above everything.** Menu and Popover popups now portal out of the page (to the document, the nearest ThemeScope or the open dialog), at z-index 60 (--menu-z, --popover-z). A menu near an app rail no longer slides under it, and a menu in a lazy tile grid is no longer clipped. A Menu's `className` still reaches its popup (through a box-less layer); tokens set on other parents no longer do, so set them on :root, a ThemeScope or the className.
- Tile ⋯ menu: a translucent dark disc behind the button, so it reads over any picture (--tile-menu-bg, --tile-menu-fg, --tile-menu-hover-bg).
- A small Select (`size="sm"`) keeps room for its arrow.
- **PageBar**: a slim, sticky page header with breadcrumbs, title, meta and actions over a blurred backdrop. It reaches the page's edges in RailShell and SidebarShell and leaves 16px below it.
- **PanelSection**: a collapsible settings group with a chevron header, an `aside` slot, a one-line `summary` while folded, `defaultOpen`, controlled `open`, and `remember`.
- Button: `xl` (56px) and `lg` (44px) sizes, a `success` variant (new --ok-strong token), and a `kbd` prop that shows the key that runs the button (pair it with useHotkey).

Size budgets: core.css 17 kB, workspace.css 6.5 kB, JS 91 kB, styles 25.5 kB, package 950 / 240 kB, for the new components.
