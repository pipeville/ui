---
"@pipeville/ui": minor
---

**Visual change:** the app menu lists Watchtower (eye icon, watchtower.pipeville.dev) where it listed Analytics.
**Action needed:** apps that pass `app="analytics"` to UIProvider or call `findApp('analytics')` use `'watchtower'`; themes that set `--app-analytics` set `--app-watchtower`.

Analytics is renamed Pipeville Watchtower (suite v0.6): the `analytics` entry in `pipevilleApps` becomes `watchtower`, and the `--app-analytics` token becomes `--app-watchtower` (same colours).
