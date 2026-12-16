// @pipeville/ui/vite: build-time helpers for pages the React app doesn't render (server error pages,
// OAuth callbacks, static HTML), so they get the app's theme too. Import the theme from @pipeville/ui/theme
// in vite.config.ts (no React needed).
import { appThemeCss, type PipevilleTheme } from './theme-core.js';

/** The subset of a Vite plugin this uses, typed here so the kit doesn't depend on Vite. */
export interface ThemeCssPlugin {
  name: string;
  transformIndexHtml(html: string): string;
  generateBundle(this: { emitFile(file: { type: 'asset'; fileName: string; source: string }): string }): void;
}

/**
 * Vite plugin: writes the app theme into index.html (an unlayered <style> in <head>, so the first paint is
 * already themed) and emits it as a stylesheet at `fileName` (default `pipeville-theme.css`) for other pages
 * to link: `<link rel="stylesheet" href="/pipeville-theme.css">`. Pair it with `@pipeville/ui/styles.css`.
 */
export function themeCss({ theme, fileName = 'pipeville-theme.css', inline = true }: {
  theme: PipevilleTheme;
  fileName?: string;
  /** Also inline the theme into index.html. Default true. */
  inline?: boolean;
}): ThemeCssPlugin {
  const css = appThemeCss(theme);
  return {
    name: 'pipeville-theme-css',
    transformIndexHtml(html) {
      return inline ? html.replace('</head>', `<style data-pv-theme>\n${css}\n</style>\n</head>`) : html;
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName, source: css });
    },
  };
}
