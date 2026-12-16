# Feedback log

Feedback on @pipeville/ui from the apps and agents that use it. Each item has where it came from, what we found when we checked, and the plan. Move items to **Done** with the version that fixed them.

## Open

### 1. No changelog where consumers look
- **From:** an app agent upgrading to 0.9 (Dec 16). Five releases in about three hours, with no notes it could find, so it had to build and screenshot-diff to know the upgrade was safe.
- **Found:**
  - Changesets does write `CHANGELOG.md` in the repo and creates GitHub Releases (v0.5.0 to v0.9.0).
  - But the npm tarball ships only `dist`, README and LICENSE, so the notes aren't in `node_modules` or on the npm page. The README doesn't link to them.
  - The entries also don't say whether an upgrade changes the look.
- **Plan:**
  - Add `CHANGELOG.md` to `files`, link it from the README and the docs header, and add a Changelog page on the docs site rendered from the same file.
  - Every changeset starts with one line: **Visual change: none** or **Visual change: …**, plus **Action needed: none** or the steps. The PR template asks for it.
  - Batch work into fewer releases: merge the Release PR at most once a day unless a fix is urgent.

### 2. 0.4.0 is missing on npm
- **From:** the same agent.
- **Found:** this is not a failed publish. 0.4.0 was the version set in the monorepo just before the kit moved here (PR 75 in pipeville-suite). The monorepo never published it, and the first release from this repo was 0.5.0. `0.0.0-stage` is a leftover from testing staged publishing.
- **Plan:** say so in CHANGELOG.md under a "0.4.0 (not published)" heading. Deprecate `0.0.0-stage` on npm (`npm deprecate @pipeville/ui@0.0.0-stage "test publish, do not use"`), which needs Kamil's npm login.

### 3. Package size doubled, and every app installs Base UI and dnd-kit
- **From:** the same agent. It reported 1.1 MB, and that apps without a board still pull in dnd-kit.
- **Found:**
  - npm reports 696 kB unpacked for 0.9.0, against 211 kB for 0.3.0. About 416 kB of that is source maps and declaration maps.
  - `tokens.generated.d.ts` is 64 kB, because it carries every token as a literal object type.
  - `@base-ui/react` and `@dnd-kit/core` are dependencies, so every app installs them. Bundles are already tree-shaken (`sideEffects` covers only CSS), so an app that never renders Board ships no dnd-kit code. Only the install is larger.
- **Plan:**
  - Drop `declarationMap` and source maps from the published build (keep them in dev), and emit the token list as a plain array with a `TokenName` union so the d.ts gets smaller.
  - Make `@dnd-kit/core` an optional peer dependency used only by Board, and document "install @dnd-kit/core to use Board". Do this in a minor version with an "Action needed" note.
  - Keep Base UI as a dependency, since most overlay components need it.
  - Add a size-limit check in CI for the tarball, the JS entry and styles.css, and report the size of each Release PR in its body.

## Liked
- `defineTheme` / `ThemeScope`: the agent's app will move its redesign onto them (Dec 16).

## Done
_(nothing yet)_
