// Copies the plain CSS sources into dist/styles (tsc only emits the TypeScript), and writes the
// opt-in legacy-classes.css (the old, unprefixed class names) next to them.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { legacyStylesheet } from './legacy-css.mjs';

const src = fileURLToPath(new URL('../src/styles', import.meta.url));
const out = fileURLToPath(new URL('../dist/styles', import.meta.url));
mkdirSync(out, { recursive: true });
cpSync(src, out, { recursive: true });
writeFileSync(`${out}/legacy-classes.css`, legacyStylesheet(src));
