// The kit's stylesheets in cascade order: follows the @import lines from src/styles/index.css down.
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

/** Paths (relative to `stylesDir`) of every file index.css pulls in, in order; import-only files and layers.css
 *  (the layer order statement) are left out. */
export function cssFiles(stylesDir, entry = 'index.css') {
  const out = [];
  const visit = (file) => {
    const css = readFileSync(file, 'utf8');
    const imports = [...css.matchAll(/@import\s+['"](.+?)['"]\s*;/g)].map((m) => join(dirname(file), m[1]));
    if (imports.length) imports.forEach(visit);
    else if (relative(stylesDir, file) !== 'layers.css') out.push(relative(stylesDir, file).replaceAll('\\', '/'));
  };
  visit(join(stylesDir, entry));
  return out;
}
