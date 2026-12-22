import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// The one source of the version the docs show: the package itself (Changesets bumps it on release).
const { version } = JSON.parse(readFileSync(r('../package.json'), 'utf8')) as { version: string };

// The docs site builds against the library source in ../src, so it always shows the current kit.
export default defineConfig({
  root: r('.'),
  base: './', // works on GitHub Pages under /<repo>/ and on a custom domain
  plugins: [react()],
  define: { __PV_VERSION__: JSON.stringify(version) },
  resolve: {
    alias: [
      { find: /^@pipeville\/ui$/, replacement: r('../src/index.ts') },
      { find: /^@pipeville\/ui\/board$/, replacement: r('../src/board.ts') },
      { find: /^@pipeville\/ui\/dnd$/, replacement: r('../src/dnd.ts') },
      { find: /^@pipeville\/ui\/charts$/, replacement: r('../src/charts.ts') },
      { find: /^@pipeville\/ui\/locales$/, replacement: r('../src/locales.ts') },
      { find: /^@pipeville\/ui\/theme$/, replacement: r('../src/theme-entry.ts') },
      { find: /^@pipeville\/ui\/vite$/, replacement: r('../src/vite.ts') },
      { find: /^@pipeville\/ui\/styles\.css$/, replacement: r('../src/styles/index.css') },
      { find: /^@pipeville\/ui\/fonts\.css$/, replacement: r('../src/styles/fonts.css') },
    ],
  },
  server: { fs: { allow: [r('..')] } },
  build: { outDir: r('dist'), emptyOutDir: true },
});
