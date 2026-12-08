import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The docs site builds against the library source in ../src, so it always shows the current kit.
export default defineConfig({
  root: r('.'),
  base: './', // works on GitHub Pages under /<repo>/ and on a custom domain
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@pipeville\/ui$/, replacement: r('../src/index.ts') },
      { find: /^@pipeville\/ui\/styles\.css$/, replacement: r('../src/styles/index.css') },
      { find: /^@pipeville\/ui\/fonts\.css$/, replacement: r('../src/styles/fonts.css') },
    ],
  },
  server: { port: 2830, strictPort: true, fs: { allow: [r('..')] } },
  preview: { port: 2830, strictPort: true },
  build: { outDir: r('dist'), emptyOutDir: true },
});
