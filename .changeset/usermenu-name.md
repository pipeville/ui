---
'@pipeville/ui': patch
---

**Visual change:** none
**Action needed:** none (tests that find the UserMenu button by the exact name "Account menu" now see "Account menu: <initials>")

UserMenu: the avatar button's accessible name is "Account menu: <initials>", so the visible initials are part of it (speech input users say what they see). Same fix as SidebarUserMenu in 0.15.0.
