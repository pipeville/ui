---
'@pipeville/ui': minor
---

**Visual change:** none
**Action needed:** only for TypeScript users of the renamed names below. Nothing breaks at runtime.

Clearer names, and the sign-in service is no longer hard-coded:

- **Component tokens are grouped by component.** `defineTheme({ components })` now types `--icon-btn-*` as `'icon-btn': { size, radius, fg, 'hover-bg', … }` (it was `icon: { 'btn-size', … }`), and the same for `section-head` and `admin-topbar`. The CSS variables are the same, so an old theme still works; TypeScript now asks for the new shape. The new `ComponentTokenGroups` type lists every component and its tokens.
- **Light and dark helpers are named for what they do.** `src/theme.ts` is now `color-scheme.ts`: `useColorScheme`, `getColorScheme`, `applyColorScheme` and `SchemePreference`. The old names (`useTheme`, `getTheme`, `applyTheme`, `Theme`) still work and are marked deprecated, so they no longer get confused with `defineTheme` themes.
- **UIProvider `identity`** names the sign-in service on AppSignIn, AppSignedOut, SignInButton and the "Signs in through …" line: `identity={{ name: 'Acme SSO', appId: 'sso', mark: <AcmeLogo /> }}`. The default is Pipeville ID, so Pipeville apps change nothing.
