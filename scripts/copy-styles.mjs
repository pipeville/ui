// Copies the plain CSS sources into dist/styles (tsc only emits the TypeScript).
import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src/styles', import.meta.url));
const out = fileURLToPath(new URL('../dist/styles', import.meta.url));
mkdirSync(out, { recursive: true });
cpSync(src, out, { recursive: true });
