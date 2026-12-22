#!/usr/bin/env node
// Keeps the docs site in step with the kit (run: `npm run check:docs`; CI runs it on every PR).
//
// Fails when:
//  - a value exported from an entry point (ENTRIES below) is in no doc page's `imports` (undocumented component),
//  - a doc page lists an import the kit doesn't export (stale docs),
//  - a page points at an example file that doesn't exist, or an example file is on no page,
//  - a full view in views/registry.ts names a file that doesn't exist.
// Type-only exports (props types, unions) are skipped: they show up in the props tables.
// Icons (I*, Logo) are documented together on the Icons page, which renders all of them.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const site = join(root, 'site/src');
const require = createRequire(join(root, 'package.json'));
const ts = require('typescript');

// ---- What the kit exports (values only), per entry point ----
// Subpath entries that are not plain re-exports of the main entry: their exports need a page with `from`.
const ENTRIES = { '@pipeville/ui': 'src/index.ts', '@pipeville/ui/board': 'src/board.ts', '@pipeville/ui/dnd': 'src/dnd.ts', '@pipeville/ui/charts': 'src/charts.ts', '@pipeville/ui/locales': 'src/locales.ts', '@pipeville/ui/vite': 'src/vite.ts' };
// @pipeville/ui/theme is the theming core without React: the main entry exports all of it, so its pages cover it.
const THEME = 'src/theme-entry.ts';
/** Internals the theme entry has always let through (it re-exports all of theme-core.ts). Not documented; don't add to them. */
const THEME_INTERNAL = new Set(['makeTheme', 'firstFontFamily']);
const program = ts.createProgram([...Object.values(ENTRIES), THEME].map((f) => join(root, f)), { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, skipLibCheck: true, noEmit: true });
const checker = program.getTypeChecker();
const exported = new Map(); // "entry name" -> source file
for (const [entry, file] of Object.entries(ENTRIES)) {
  const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(join(root, file)));
  for (const sym of checker.getExportsOfModule(moduleSymbol)) {
    const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
    if (!(target.flags & ts.SymbolFlags.Value)) continue;
    const src = target.declarations?.[0]?.getSourceFile().fileName ?? '';
    exported.set(`${entry} ${sym.getName()}`, relative(join(root, 'src'), src));
  }
}
if (exported.size < 50) fail([`Read only ${exported.size} exports; the script is probably broken.`]);
const isIcon = (key) => exported.get(key) === 'icons.tsx';

// ---- What the docs cover ----
const pagesDir = join(site, 'docs/pages');
const pagesSrc = readdirSync(pagesDir).filter((f) => f.endsWith('.tsx')).map((f) => readFileSync(join(pagesDir, f), 'utf8')).join('\n');
const documented = new Map(); // name -> page slugs
const pageRe = /\{\s*slug:\s*'([^']+)'([\s\S]*?)(?=\n\s*\{\s*slug:|\n\];)/g;
const exampleIds = new Map(); // id -> slug
for (const [, slug, body] of pagesSrc.matchAll(pageRe)) {
  const imports = body.match(/imports:\s*\[([^\]]*)\]/);
  const from = body.match(/from:\s*'([^']+)'/)?.[1] ?? '@pipeville/ui';
  for (const [, name] of imports?.[1].matchAll(/'([^']+)'/g) ?? []) documented.set(`${from} ${name}`, [...(documented.get(`${from} ${name}`) ?? []), slug]);
  for (const [, id] of body.matchAll(/\{\s*id:\s*'([^']+)'/g)) exampleIds.set(id, slug);
}
// Pages with their own render function (Foundations…) list examples in their own files.
for (const f of readdirSync(join(site, 'docs'))) {
  if (!f.endsWith('.tsx')) continue;
  for (const [, id] of readFileSync(join(site, 'docs', f), 'utf8').matchAll(/\{\s*id:\s*'([\w-]+\/[\w-]+)'/g)) exampleIds.set(id, f);
}
if (documented.size < 50) fail([`Read only ${documented.size} documented names from docs/pages; the script is probably broken.`]);

const problems = [];
for (const sym of checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(join(root, THEME))))) {
  const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
  if (target.flags & ts.SymbolFlags.Value && !THEME_INTERNAL.has(sym.getName()) && !exported.has(`@pipeville/ui ${sym.getName()}`)) problems.push(`@pipeville/ui/theme exports ${sym.getName()}, which the main entry doesn't. Export it there too, or give the theme entry its own pages.`);
}
for (const [key, file] of exported) {
  if (isIcon(key)) continue;
  if (!documented.has(key)) problems.push(`Undocumented export: ${key.replace(' ', ' → ')} (src/${file}). Add it to a page's \`imports\` (with \`from\` for a subpath) in site/src/docs/pages/.`);
}
for (const [key, slugs] of documented) {
  if (!exported.has(key)) problems.push(`Page "${slugs.join('", "')}" lists ${key.replace(' ', ' → ')}, which isn't exported there (renamed or removed?).`);
}

// ---- Examples: every referenced file exists, every file is referenced ----
const exDir = join(site, 'examples');
const exampleFiles = new Set();
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.tsx')) exampleFiles.add(relative(exDir, p).replace(/\\/g, '/').replace(/\.tsx$/, ''));
  }
};
walk(exDir);
for (const [id, slug] of exampleIds) if (!exampleFiles.has(id)) problems.push(`Page "${slug}" shows example ${id}, but examples/${id}.tsx doesn't exist.`);
for (const id of exampleFiles) if (!exampleIds.has(id)) problems.push(`examples/${id}.tsx is on no page. Reference it from docs/pages/ or delete it.`);

// ---- Full views ----
const registry = readFileSync(join(site, 'views/registry.ts'), 'utf8');
for (const [, file, uses] of registry.matchAll(/file:\s*'([^']+)'[\s\S]*?uses:\s*\[([^\]]*)\]/g)) {
  if (!existsSync(join(site, 'views', `${file}.tsx`))) problems.push(`views/registry.ts lists view ${file}, but views/${file}.tsx doesn't exist.`);
  for (const [, u] of uses.matchAll(/'([^']+)'/g)) if (!existsSync(join(site, 'views', u))) problems.push(`views/registry.ts: view ${file} uses ${u}, which doesn't exist.`);
}

if (problems.length) fail(problems);
console.log(`UI docs in sync: ${exported.size} exports (${[...exported.keys()].filter(isIcon).length} icons) across ${Object.keys(ENTRIES).length} entry points, ${exampleFiles.size} examples.`);

function fail(lines) {
  console.error(`UI docs are out of date (${lines.length}):\n${lines.map((l) => `  - ${l}`).join('\n')}`);
  process.exit(1);
}
