#!/usr/bin/env node
// Keeps the docs site in step with the kit (run: `npm run check:docs`; CI runs it on every PR).
//
// Fails when:
//  - a value exported from src/index.ts is in no doc page's `imports` (undocumented component),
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
const uiIndex = join(root, 'src/index.ts');
const site = join(root, 'site/src');
const require = createRequire(join(root, 'package.json'));
const ts = require('typescript');

// ---- What the kit exports (values only) ----
const program = ts.createProgram([uiIndex], { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, skipLibCheck: true, noEmit: true });
const checker = program.getTypeChecker();
const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(uiIndex));
const exported = new Map(); // name -> source file
for (const sym of checker.getExportsOfModule(moduleSymbol)) {
  const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
  if (!(target.flags & ts.SymbolFlags.Value)) continue;
  const file = target.declarations?.[0]?.getSourceFile().fileName ?? '';
  exported.set(sym.getName(), relative(join(root, 'src'), file));
}
if (exported.size < 50) fail([`Read only ${exported.size} exports from ${uiIndex}; the script is probably broken.`]);
const isIcon = (name) => exported.get(name) === 'icons.tsx';

// ---- What the docs cover ----
const pagesSrc = readFileSync(join(site, 'docs/pages.tsx'), 'utf8');
const documented = new Map(); // name -> page slugs
const pageRe = /\{\s*slug:\s*'([^']+)'([\s\S]*?)(?=\n\s*\{\s*slug:|\n\];)/g;
const exampleIds = new Map(); // id -> slug
for (const [, slug, body] of pagesSrc.matchAll(pageRe)) {
  const imports = body.match(/imports:\s*\[([^\]]*)\]/);
  for (const [, name] of imports?.[1].matchAll(/'([^']+)'/g) ?? []) documented.set(name, [...(documented.get(name) ?? []), slug]);
  for (const [, id] of body.matchAll(/\{\s*id:\s*'([^']+)'/g)) exampleIds.set(id, slug);
}
// Pages with their own render function (Foundations…) list examples in their own files.
for (const f of readdirSync(join(site, 'docs'))) {
  if (f === 'pages.tsx' || !f.endsWith('.tsx')) continue;
  for (const [, id] of readFileSync(join(site, 'docs', f), 'utf8').matchAll(/\{\s*id:\s*'([\w-]+\/[\w-]+)'/g)) exampleIds.set(id, f);
}
if (documented.size < 50) fail([`Read only ${documented.size} documented names from docs/pages.tsx; the script is probably broken.`]);

const problems = [];
for (const [name, file] of exported) {
  if (isIcon(name)) continue;
  if (!documented.has(name)) problems.push(`Undocumented export: ${name} (src/${file}). Add it to a page's \`imports\` in site/src/docs/pages.tsx.`);
}
for (const [name, slugs] of documented) {
  if (!exported.has(name)) problems.push(`Page "${slugs.join('", "')}" lists ${name}, which @pipeville/ui doesn't export (renamed or removed?).`);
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
for (const id of exampleFiles) if (!exampleIds.has(id)) problems.push(`examples/${id}.tsx is on no page. Reference it from docs/pages.tsx or delete it.`);

// ---- Full views ----
const registry = readFileSync(join(site, 'views/registry.ts'), 'utf8');
for (const [, file, uses] of registry.matchAll(/file:\s*'([^']+)'[\s\S]*?uses:\s*\[([^\]]*)\]/g)) {
  if (!existsSync(join(site, 'views', `${file}.tsx`))) problems.push(`views/registry.ts lists view ${file}, but views/${file}.tsx doesn't exist.`);
  for (const [, u] of uses.matchAll(/'([^']+)'/g)) if (!existsSync(join(site, 'views', u))) problems.push(`views/registry.ts: view ${file} uses ${u}, which doesn't exist.`);
}

if (problems.length) fail(problems);
console.log(`UI docs in sync: ${exported.size} exports (${[...exported.keys()].filter(isIcon).length} icons), ${exampleFiles.size} examples.`);

function fail(lines) {
  console.error(`UI docs are out of date (${lines.length}):\n${lines.map((l) => `  - ${l}`).join('\n')}`);
  process.exit(1);
}
