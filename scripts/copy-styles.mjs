// Copies the plain CSS sources into dist/styles (tsc only emits the TypeScript), and writes the auth-css entry.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { authModule, authTypes } from './auth-css.mjs';

const src = fileURLToPath(new URL('../src/styles', import.meta.url));
const out = fileURLToPath(new URL('../dist/styles', import.meta.url));
mkdirSync(out, { recursive: true });
cpSync(src, out, { recursive: true });
writeFileSync(new URL('../dist/auth-css.js', import.meta.url), authModule(src));
writeFileSync(new URL('../dist/auth-css.d.ts', import.meta.url), authTypes);
