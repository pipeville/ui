---
'@pipeville/ui': patch
---

**Visual change:** a highlighted Stat in a `cards` StatGrid shows again (its background was lost, leaving the text invisible); links inside running text (`p`, `li`, `dd`, `blockquote` anchors without a class) get a soft underline (`--prose-link-decoration`, `--prose-link-underline`); calendar days from the neighbouring months are blank (`--cal-outside-visibility: visible` brings them back); a selected calendar day uses dark text in dark mode; filter chip labels are slightly darker.
**Action needed:** none

Accessibility fixes from the browser check (axe on every docs page, light and dark):

- Brand and AppBrand: visible words and the accessible name match (speech input).
- SidebarUserMenu: the button's name is "Account menu: <name> <email>" instead of hiding the visible name.
- Table and CodeBlock become a keyboard tab stop while their content overflows, so it can be scrolled without a mouse.
