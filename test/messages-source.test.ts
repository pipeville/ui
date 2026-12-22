// Reads the source instead of the screen: text a component writes itself has to come from src/messages.ts, or it stays
// English in every app. Covers states a render test may miss.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const files = ['src/components', 'src/shells', 'src/internal'].flatMap((dir) =>
  readdirSync(dir).filter((f) => f.endsWith('.tsx')).map((f) => join(dir, f)));

/** Attributes and props a person sees or a screen reader reads out. */
const SAID = /^(aria-label|aria-roledescription|aria-description|aria-valuetext|title|placeholder|label|alt|summary|subtitle|hint|text|heading)$/;
/** Parameters with a default that is text: `label = 'Search'`. */
const words = (s: string) => /\p{L}{2,}/u.test(s);
/** Names and key caps, not words. */
const NAMES = new Set(['Pipeville', 'ID', 'esc']);

function literals(node: ts.Node): string[] {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text];
  if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map((s) => s.literal.text)];
  if (ts.isConditionalExpression(node)) return [...literals(node.whenTrue), ...literals(node.whenFalse)];
  if (ts.isBinaryExpression(node)) return node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ? literals(node.right) : [...literals(node.left), ...literals(node.right)];
  if (ts.isParenthesizedExpression(node)) return literals(node.expression);
  return [];
}

function ownText(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const report = (node: ts.Node, text: string) => {
    const said = text.trim();
    if (words(said) && !NAMES.has(said)) found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1} ${said}`);
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) report(node, node.text);
    else if (ts.isJsxAttribute(node) && SAID.test(node.name.getText()) && node.initializer) {
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (value) for (const t of literals(value)) report(node, t);
    } else if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
      for (const t of literals(node.expression)) report(node, t);
    } else if ((ts.isBindingElement(node) || ts.isParameter(node)) && node.initializer) {
      // A capital letter tells text ('Search') from an option ('start').
      for (const t of literals(node.initializer)) if (/^\p{Lu}\p{Ll}/u.test(t)) report(node, t);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe('the source has no text of its own', () => {
  it.each(files)('%s', (file) => {
    expect(ownText(file)).toEqual([]);
  });

  it('numbers and dates are never written in a fixed or forgotten locale', () => {
    const loose = files.filter((f) => /toLocale(Date|Time)?String\(\)|new Intl\.\w+\((undefined|'en)/.test(readFileSync(f, 'utf8')));
    expect(loose).toEqual([]);
  });
});
