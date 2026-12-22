import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The docs site's examples as "<group>/<Name>", for the browser checks; only the one named by `--example=` when given. */
export function exampleIds() {
  const only = process.argv.find((a) => a.startsWith('--example='))?.slice(10);
  if (only) return [only];
  const dir = fileURLToPath(new URL('../site/src/examples', import.meta.url));
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.tsx'))
    .map((e) => join(e.parentPath, e.name).slice(dir.length + 1, -4).replaceAll('\\', '/')).sort();
}
