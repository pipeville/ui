---
'@pipeville/ui': minor
---

**Visual change:** none, once apps pass their list. Without one, AppShell shows no app menu and no "Your account" item.
**Action needed:** the kit no longer ships a list of apps. `pipevilleApps`, `externalApps`, `identityApp`, `findApp` and the `--app-*` colour tokens are gone. Pass your suite's apps as UIProvider `apps` (mark outside tools `external: true` and apps kept out of menus, like a sign-in app, `hidden: true`) and the account page as UIProvider `accountHref`. Use literal colours (or your own tokens) for `color`. AppSwitcher and AppLauncher default to UIProvider `apps`; `menuApps(apps)` splits a list into apps and outside tools.
