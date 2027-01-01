# Testing

Two tiers: quick checks on every PR, and slow, browser-based ones only when they matter.

## Fast tier: every PR and every push to main

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) ("Checks"). Must pass to merge. Budget: about 3
minutes on GitHub's runners, 10 at most (the job times out after that).

| Step | What it catches |
| --- | --- |
| `npm run typecheck` | Types in the kit, tests and docs site |
| `npm run lint` | ESLint (typed rules, React hooks, **jsx-a11y strict** on `src/`, no static inline styles), then stylelint and Prettier on the CSS (`npm run format` fixes both) |
| `npm run test:coverage` | Vitest: unit tests (Node), component tests (jsdom + Testing Library), **axe on every docs example** (`test/a11y.test.tsx`), and the **coverage floor** in `vitest.config.ts` |
| `npm run check:docs` | Every export has a docs page, every props table matches its component's types, and the token reference and CSS entries are in sync |
| `npm run build`, `check:package`, `site:build` | The package builds, publint/attw pass, size budgets hold, the docs site builds |

Run all of it locally with:

```sh
npm run typecheck && npm run lint && npm run test:coverage && npm run check:docs
npm run build && npm run check:package && npm run site:build
```

`npm test` is the same tests without coverage (faster while you work); `npx vitest run test/basics.test.tsx`
runs one file. The coverage report is in `coverage/index.html`.

### Rules for this tier

- Nothing that starts a browser, a server or a network call. jsdom only.
- New components come with tests and a docs example (the example is axe-checked automatically).
- Coverage floors only go up. If a change drops coverage under a floor, add tests; don't lower the floor.
- jsdom can't open Base UI menus with user-event clicks: open them from the keyboard (`{Enter}`) or with
  `fireEvent`. It has no layout, so colour contrast and sizes aren't checked here.

## Heavy tier: at critical times only

[`.github/workflows/heavy-checks.yml`](.github/workflows/heavy-checks.yml) ("Heavy checks"). About 5
minutes. Runs every docs page in real Chromium, in the light and the dark scheme, through axe: colour
contrast, links told apart from text, scrollable regions, anything that needs real layout.

It starts with `npm run test:cascade`, which opens every example at a desktop and a phone width and fails
when a style loses to a less specific one in a later file. Each stylesheet is its own cascade layer, so
that can happen without either file looking wrong. Move the two rules into one file to fix it.
`npm run test:layout` follows: at 390px no example may make the page scroll sideways, and the StatusBars tooltips
must stay on the screen with their text inside. A sidebar menu taller than the screen must scroll, with the account menu in reach.
A tall dialog must fit an iPhone's screen, with its footer in reach.

It runs only:

- on a PR labelled **`heavy-checks`**. Add the label when a PR changes colours, tokens, themes, CSS or
  focus behaviour;
- **before a release**: run it by hand (Actions > Heavy checks > Run workflow, branch
  `changeset-release/main`) before merging the Release PR. The bot opens that PR, so the
  checks don't run on it by themselves; its code is what already passed on `main`;
- when a release lands on `main` (the merge changes `CHANGELOG.md`);
- weekly (Monday 06:00 UTC), to catch drift from dependency updates.

Locally: `npm run site:build && npm run test:browser` (needs Playwright's Chromium:
`npx playwright install chromium`). `-- --page=calendar` checks one page, `-- --report` lists every problem.

Known problems are in [`scripts/a11y-baseline.json`](scripts/a11y-baseline.json) (rule, page and scheme →
how many elements fail). The check fails only on **new** ones. When you fix one, run
`npm run test:browser -- --update-baseline` and commit the smaller file. Never grow the baseline to get a
PR through, except with the owner's OK.

## Adding a heavy check

Anything slower than a few seconds, or that needs a browser, a server or the network (visual snapshots,
end-to-end flows, bundle analysis), goes in `heavy-checks.yml` as its own job with the same `if:` and
triggers, never in `ci.yml`.
