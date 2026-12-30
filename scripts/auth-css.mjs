// The styles of sign-in pages as one string, for pages a server renders without React: @pipeville/ui/auth-css.
// copy-styles.mjs writes the module into dist.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { layerOf } from './gen-css-entries.mjs';

/** In styles.css order. */
export const AUTH_FILES = [
  'tokens.css', 'base.css', 'components/brand.css', 'components/form-controls.css', 'components/buttons.css', 'components/alerts.css', 'components/cards.css',
  'components/decorations.css', 'components/one-time-codes.css', 'components/card-options.css', 'components/headings.css', 'shells/tokens.css', 'shells/auth-shell.css', 'utilities.css',
];

export function authCss(stylesDir) {
  const css = `@layer ${AUTH_FILES.map(layerOf).join(',')};${AUTH_FILES.map((f) => readFileSync(join(stylesDir, f), 'utf8')).join('\n')}`
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1').replace(/;}/g, '}');
  // Component tokens nothing here reads: those of the app shells. The base tokens all stay.
  return css.replace(/:where\(:root\)\{([^}]*)\}/g, (_, body) => {
    const kept = body.split(';').filter((d) => css.includes(`var(${d.slice(0, d.indexOf(':'))}`));
    return kept.length ? `:where(:root){${kept.join(';')}}` : '';
  }).trim();
}

export const authModule = (stylesDir) => `/** The kit's styles for sign-in pages drawn on a server: put them in a <style> element. */\nexport const authCss = ${JSON.stringify(authCss(stylesDir))};\n`;
export const authTypes = `/** The kit's styles for sign-in pages drawn on a server, as one string: put them in a <style> element. */\nexport declare const authCss: string;\n`;
