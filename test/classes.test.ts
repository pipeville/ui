import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, it } from 'vitest';

// A class the components output but no stylesheet styles gives no error anywhere: the prop just stops working. This
// reads every class name in the source, with the ones built from props (`pv-${weight}`) written out from their types.

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'src').replaceAll('\\', '/');
const files = (dir: string, ext: RegExp) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => ext.test(f)).map((f) => join(dir, f));

/** Classes without a rule on purpose: names to find an element by, for apps and for the kit itself. */
const HOOKS = new Set<string>([
  // Parts to find
  'pv-chart-band', 'pv-chrome', 'pv-combobox-list', 'pv-load-more-end', 'pv-menu-layer', 'pv-meter-stat-limit', 'pv-nav-group-label',
  'pv-rail-foot', 'pv-rail-sheet-top', 'pv-rail-user', 'pv-table-group',
  // The default of a prop whose other values are styled
  'pv-bento-rows-1', 'pv-bento-span-1', 'pv-chart-bar', 'pv-chart-grouped', 'pv-chart-overlap', 'pv-identity-md', 'pv-status-bars-md',
  // `pv-sm` beside it does the styling
  'pv-period-sm',
  // A localStorage key, not a class
  'pv-tile-size',
]);

/** Every value a type can have as text, or null when it can be any string. */
function values(checker: ts.TypeChecker, type: ts.Type): string[] | null {
  if (type.isUnion()) {
    const all = type.types.map((t) => values(checker, t));
    return all.includes(null) ? null : all.flatMap((v) => v!);
  }
  if (type.isStringLiteral() || type.isNumberLiteral()) return [String(type.value)];
  return type.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null | ts.TypeFlags.BooleanLiteral) ? [] : null;
}

function usedClasses() {
  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(root, 'tsconfig.build.json'), ts.sys.readFile).config, ts.sys, root);
  const program = ts.createProgram(config.fileNames, { ...config.options, noEmit: true });
  const checker = program.getTypeChecker();
  const used = new Map<string, string>();
  const open: string[] = [];
  const add = (text: string, node: ts.Node) => {
    const file = node.getSourceFile();
    for (const name of text.split(/\s+/)) if (/^pv-[\w-]+$/.test(name)) used.set(name, `${file.fileName.slice(src.length + 1)}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
  };
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node)) add(node.text, node);
    if (ts.isTemplateExpression(node) && !/^pv-[\w-]+:/.test(node.head.text) /* a storage key */ && /(^|\s)pv-/.test([node.head, ...node.templateSpans.map((s) => s.literal)].map((l) => l.text).join(' '))) {
      let texts = [node.head.text];
      for (const span of node.templateSpans) {
        // Text of its own beside the class (`pv-toast${open ? ' pv-err' : ''}`) resolves the same way.
        const parts = values(checker, checker.getTypeAtLocation(span.expression));
        if (!parts) { open.push(`${node.getSourceFile().fileName.slice(src.length + 1)}: ${node.getText()}`); return; }
        texts = texts.flatMap((t) => parts.map((p) => t + p + span.literal.text));
      }
      texts.forEach((t) => add(t, node));
    }
    ts.forEachChild(node, visit);
  };
  for (const f of program.getSourceFiles()) if (f.fileName.startsWith(src) && /[/\\](components|shells|internal)[/\\]/.test(f.fileName)) visit(f);
  return { used, open };
}

it('every class a component uses has a CSS rule', () => {
  const css = files(join(src, 'styles'), /\.css$/).map((f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
  const styled = new Set([...css.matchAll(/\.(pv-[\w-]+)/g)].map((m) => m[1]!));
  const { used, open } = usedClasses();
  expect(open, 'class names built from any string: give the value a union type').toEqual([]);
  expect(used.size).toBeGreaterThan(400);
  expect([...used].filter(([name]) => !styled.has(name) && !HOOKS.has(name)).map(([name, at]) => `${name} (${at})`)).toEqual([]);
  expect([...HOOKS].filter((name) => styled.has(name) || !used.has(name)), 'hooks that are styled or gone').toEqual([]);
}, 60_000);
