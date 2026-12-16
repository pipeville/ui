# Changesets

Every PR that changes what the package ships adds one: `npm run changeset`, pick patch, minor or
major. While the kit is 0.x, a breaking change (a renamed or removed export, token, part or class) is
a minor; anything else is a patch.

Start every changeset with these two lines, so an app can tell from the changelog alone whether an
upgrade is safe:

```md
**Visual change:** none | what changes on screen, and for which components
**Action needed:** none | what an app must change (imports, props, dependencies)
```

Then describe the change. Merging to `main` keeps a "Release" PR up to date with the next version
and CHANGELOG.md (shipped in the package). Merge the Release PR at most once a day unless a fix is
urgent: every release is work for the apps that follow it.
