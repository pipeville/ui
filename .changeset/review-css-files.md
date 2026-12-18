---
'@pipeville/ui': patch
---

**Visual change:** none
**Action needed:** none

The stylesheets are split into one file per component group (`src/styles/components/*.css`, `src/styles/shells/*.css`), formatted with Prettier and checked with stylelint (`npm run lint` runs both; `npm run format` fixes). `styles.css` imports them in the same order, so the cascade is unchanged. The token reference now shows colours in lower case, as the stylesheets write them.
