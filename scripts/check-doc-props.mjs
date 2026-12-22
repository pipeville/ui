#!/usr/bin/env node
// Compares the props tables on the docs site (site/src/docs/pages) with the components' real types. Part of
// `npm run check:docs`.
//
// For every table named after a component ("Button", "DatePicker / DateRangePicker", "Select<T>") it fails when:
//  - a row names a prop the component doesn't have,
//  - the component has a prop of its own that none of its tables mention,
//  - a row's 'a' | 'b' type misses one of the prop's string values, or lists one it doesn't take.
// Only props declared in src/ count, not the ones every element has. A table may point at another component instead
// of repeating it ("As on Field", "Select props"): a component named in the table covers its props.
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ts = createRequire(join(root, 'package.json'))('typescript');
const pagesDir = join(root, 'site/src/docs/pages');
const pageFiles = readdirSync(pagesDir).filter((f) => f.endsWith('.tsx')).map((f) => join(pagesDir, f));
const entries = ['index', 'board', 'dnd', 'charts'].map((f) => join(root, `src/${f}.ts`));
const program = ts.createProgram([...entries, ...pageFiles], {
  jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, strict: true, skipLibCheck: true, noEmit: true,
});
const checker = program.getTypeChecker();
const src = join(root, 'src').replace(/\\/g, '/');

/** Never worth a row of their own. */
const COMMON = new Set(['children', 'className', 'style', 'id', 'ref', 'key']);

/** Component name -> its props by name (a union of props gives every member's). */
const components = new Map();
for (const file of entries) {
  const at = program.getSourceFile(file);
  for (const sym of checker.getExportsOfModule(checker.getSymbolAtLocation(at))) {
    const name = sym.getName();
    const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
    if (!/^[A-Z][a-z]/.test(name) || !(target.flags & ts.SymbolFlags.Value)) continue;
    const type = checker.getTypeOfSymbolAtLocation(target, at);
    const signature = type.getCallSignatures()[0];
    if (!signature) continue;
    components.set(name, propsOf(signature, at));
    for (const part of type.getProperties().filter((p) => /^[A-Z]/.test(p.getName()))) { // FormGrid.Full
      const sub = checker.getTypeOfSymbolAtLocation(part, at).getCallSignatures()[0];
      if (sub) components.set(`${name}.${part.getName()}`, propsOf(sub, at));
    }
  }
}
if (components.size < 50) fail([`Read only ${components.size} components; the script is probably broken.`]);

function propsOf(signature, at) {
  const props = new Map();
  const [param] = signature.parameters;
  if (!param) return props;
  const type = checker.getTypeOfSymbolAtLocation(param, at);
  for (const member of type.isUnion() ? type.types : [type]) {
    for (const p of checker.getPropertiesOfType(member)) {
      const value = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(p, at));
      const own = (p.declarations ?? []).some((d) => d.getSourceFile().fileName.replace(/\\/g, '/').startsWith(`${src}/`));
      const known = props.get(p.name);
      const parts = value.isUnion() ? value.types : [value];
      props.set(p.name, {
        own: own || !!known?.own,
        // Its string values, when it is a choice between fixed ones.
        values: new Set([...(known?.values ?? []), ...parts.filter((t) => t.isStringLiteral()).map((t) => t.value)]),
        open: !!known?.open || parts.some((t) => t.flags & ts.TypeFlags.String || t.flags & ts.TypeFlags.TypeParameter),
      });
    }
  }
  return props;
}

/** Text of a cell: a string, or everything written in a JSX one. */
const text = (node) => (ts.isStringLiteralLike(node) ? node.text : node.getText());
const problems = [];
let tables = 0;
/** Component -> where its first table is and the words in all of them. */
const mentioned = new Map();
for (const file of pageFiles) {
  const at = program.getSourceFile(file);
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const get = (key) => node.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText(at) === key)?.initializer;
      const name = get('name');
      const rows = get('rows');
      if (name && rows && ts.isStringLiteralLike(name) && ts.isArrayLiteralExpression(rows)) check(name.text, rows, `${file.slice(pagesDir.length + 1)}:${at.getLineAndCharacterOfPosition(name.getStart(at)).line + 1}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(at);
}

function check(title, rowsNode, where) {
  const names = title.replace(/ only$/, '').split(/\s*[/·,]\s*/).map((n) => n.replace(/\s*<.*$/, '')).filter((n) => components.has(n));
  if (!names.length) return;
  tables++;
  const rows = rowsNode.elements.map((r) => (ts.isArrayLiteralExpression(r) ? r.elements.map(text) : [r.getText()]));
  const words = new Set(rows.flat().join(' ').match(/[A-Za-z][\w.]*/g));
  // Rows like ['FilterToggle', 'label, value…']: one row per component rather than per prop.
  const perComponent = rows.some(([first]) => components.has(first));
  const covered = new Set([...words].filter((w) => components.has(w) && !names.includes(w)).flatMap((w) => [...components.get(w).keys()]));
  for (const [cell, type = ''] of perComponent ? [] : rows) {
    for (const prop of cell.split(/\s*[/,]\s*/)) {
      if (!/^[a-z]\w*$/.test(prop) || prop === 'children') continue;
      const found = names.map((n) => components.get(n).get(prop)).filter(Boolean);
      if (!found.length) { problems.push(`${where} ${title}: \`${prop}\` isn't a prop.`); continue; }
      const listed = [...type.matchAll(/'([^']*)'/g)].map((m) => m[1]);
      const values = new Set(found.flatMap((f) => [...f.values]));
      if (!listed.length || !values.size || found.some((f) => f.open)) continue;
      const missing = [...values].filter((v) => !listed.includes(v));
      const extra = listed.filter((v) => !values.has(v));
      if (missing.length) problems.push(`${where} ${title}: \`${prop}\` also takes ${missing.map((v) => `'${v}'`).join(', ')}.`);
      if (extra.length) problems.push(`${where} ${title}: \`${prop}\` doesn't take ${extra.map((v) => `'${v}'`).join(', ')}.`);
    }
  }
  for (const n of names) {
    const seen = mentioned.get(n) ?? { where: `${where} ${title}`, words: new Set() };
    for (const w of [...words, ...covered]) seen.words.add(w);
    mentioned.set(n, seen);
  }
}
for (const [name, { where, words }] of mentioned) {
  const missing = [...components.get(name)].filter(([p, info]) => info.own && !COMMON.has(p) && !/^(aria|data)-/.test(p) && !words.has(p)).map(([p]) => `\`${p}\``);
  if (missing.length) problems.push(`${where}: ${name} also has ${missing.join(', ')}.`);
}
if (tables < 50) fail([`Matched only ${tables} props tables to components; the script is probably broken.`]);
if (problems.length) fail(problems);
console.log(`Props tables in sync: ${tables} tables.`);

function fail(lines) {
  console.error(`Props tables are out of date (${lines.length}):\n${lines.map((l) => `  - ${l}`).join('\n')}`);
  process.exit(1);
}
