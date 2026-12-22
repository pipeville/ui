import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// The docs examples import the kit by its package name; point it at the source, as the docs site does.
const alias = [
  { find: /^@pipeville\/ui$/, replacement: r('./src/index.ts') },
  { find: /^@pipeville\/ui\/(board|charts|dnd|locales|theme|vite)$/, replacement: r('./src/$1.ts') },
];

// Pure helpers run in Node; components (*.test.tsx) in jsdom with Testing Library.
export default defineConfig({
  test: {
    // `npm run test:coverage` (CI) fails if coverage of the kit's source drops under these floors. Raise them as
    // tests are added; don't lower them to land a change.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/tokens.generated.ts'],
      reporter: ['text-summary', 'html'],
      thresholds: { lines: 92, statements: 89, functions: 87, branches: 84 },
    },
    projects: [
      { test: { name: 'unit', include: ['test/**/*.test.ts'], environment: 'node', env: { TZ: 'UTC' } } },
      { resolve: { alias }, test: { name: 'dom', include: ['test/**/*.test.tsx'], environment: 'jsdom', env: { TZ: 'UTC' }, setupFiles: ['test/setup.ts'] } },
    ],
  },
});
