---
'@pipeville/ui': minor
---

Menu, MenuItem, ActionMenu, UserMenu, SidebarUserMenu, AppSwitcher and MenuThemeSwitch now sit on Base UI's Menu: arrow keys, Home/End and type-ahead move between items, focus returns to the trigger, and popups flip or shrink (with scrolling) when there is no room instead of running off screen. The popup still renders inside the `.menu` wrapper, so app CSS like `.my-menu .menu-pop` keeps working. New `MenuLinkItem` for hand-laid-out menus. New `--menu-*` component tokens; the old `.menu-pop-up`, `.menu-pop-down` and `.menu-pop-up-start` classes are gone (placement is computed now).

Breaking for custom triggers: `trigger` must return one element that takes a ref and spreads props (a `<button>`, Button or IconButton all do). The peer dependency is now React 19, which passes `ref` as a prop through the kit's own components.
