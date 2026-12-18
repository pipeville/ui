import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// The kit (src), its tests and the docs site (site). Node globals for scripts and configs.
export default tseslint.config(
  { ignores: ['**/dist', '**/node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['**/*.{js,mjs,ts}'], ignores: ['src/**', 'site/src/**'], languageOptions: { globals: globals.node } },
  {
    files: ['src/**/*.{ts,tsx}', 'site/src/**/*.{ts,tsx}', 'test/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  // Accessibility lint (strict) for the kit's own components.
  { ...jsxA11y.configs.strict, files: ['src/**/*.tsx'] },
  // Filter popovers focus their input as they open, on purpose (focus would otherwise stay on the trigger).
  { files: ['src/components/Filters.tsx'], rules: { 'jsx-a11y-x/no-autofocus': 'off' } },
  {
    // The kit's own components style through classes and tokens; an inline style may only carry values
    // computed at render time (a bar's width, a series color). The docs site's examples are exempt.
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...[
        "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[value.type='Literal']",
        "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[value.type='UnaryExpression'][value.argument.type='Literal']",
        "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[value.type='TemplateLiteral'][value.expressions.length=0]",
      ].map((selector) => ({ selector, message: 'Static inline style: use a class in the kit CSS. Inline styles are for values computed at render time.' }))],
    },
  },
  {
    // Promises in the kit are awaited, returned or explicitly voided: a dropped rejection is a silent failure.
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
    },
  },
  { rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] } },
);
