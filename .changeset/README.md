# Changesets

Every PR that changes what the package ships adds one: `npm run changeset`, pick patch, minor or
major, and write one line for the changelog. While the kit is 0.x, a breaking change (a renamed or
removed export, token, part or class) is a minor; anything else is a patch.

Merging to `main` keeps a "Release" PR up to date with the next version and CHANGELOG.md. Merging
that PR publishes to npm.
