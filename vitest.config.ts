import { defineConfig } from 'vitest/config';

// Pure helpers run in Node; components (*.test.tsx) in jsdom with Testing Library.
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['test/**/*.test.ts'], environment: 'node', env: { TZ: 'UTC' } } },
      { test: { name: 'dom', include: ['test/**/*.test.tsx'], environment: 'jsdom', env: { TZ: 'UTC' }, setupFiles: ['test/setup.ts'] } },
    ],
  },
});
