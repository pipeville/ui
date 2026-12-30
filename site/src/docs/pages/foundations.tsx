import { ColorsPage, CssClassesPage, IconsPage, TypographyPage } from '../Foundations';
import { InspectorPage, ThemingPage, TokensPage } from '../Theming';
import type { DocPage } from './types';

/** The "Foundations" pages, in sidebar order. */
export const foundations: DocPage[] = [
  { slug: 'colors', title: 'Colors & tokens', group: 'Foundations', render: ColorsPage,
    summary: 'The base tokens: CSS custom properties with a light and a dark value, so a theme or scheme switches without re-rendering.' },
  { slug: 'theming', title: 'Theming', group: 'Foundations', render: ThemingPage, wide: true,
    imports: ['porcelain', 'dusk', 'themes', 'defineTheme', 'ThemeScope', 'ThemeStyle', 'useThemeScope', 'themeId', 'appThemeCss', 'readToken', 'isDarkAt'],
    summary: 'Two built-in themes, Porcelain (the default) and Dusk, and how to re-theme an app, a subtree or one component part with defineTheme, ThemeScope or plain CSS.' },
  { slug: 'theme-css', title: 'Static theme CSS', group: 'Foundations', imports: ['themeCss'], from: '@pipeville/ui/vite',
    summary: 'The app theme as a plain stylesheet, for pages React never renders: server error pages, OAuth callback errors, static HTML.',
    notes: 'Write the theme with `defineTheme` from `@pipeville/ui/theme` (the theming core without React) so vite.config.ts can import it in Node. The stylesheet holds only the theme: link the kit’s styles.css too. See Theming › Pages React doesn’t render.',
    props: [
      { name: 'themeCss(options)', rows: [
        ['theme', 'PipevilleTheme', '—', 'Required. The app theme (defineTheme).'],
        ['fileName', 'string', "'pipeville-theme.css'", 'Where the stylesheet is emitted in the build output.'],
        ['inline', 'boolean', 'true', 'Also write the theme into index.html as an unlayered <style>, so the first paint is themed.'],
      ] },
      { name: 'appThemeCss(theme)', rows: [['returns', 'string', '—', 'The theme as rules on `:root, [data-theme]` plus its color-scheme: what UIProvider writes. From @pipeville/ui or @pipeville/ui/theme.']] },
    ] },
  { slug: 'auth-css', title: 'Sign-in pages without React', group: 'Foundations',
    summary: 'The styles of a sign-in page as one string, for HTML a server renders with no React, scripts or stylesheet links.',
    notes: '`import { authCss } from "@pipeville/ui/auth-css"` works in Node. Put it in the page’s <style> element, with a nonce or a hash of it if the page has a content security policy, and the app’s own theme after it: `appThemeCss(theme)` from `@pipeville/ui/theme`. Light or dark follows the system, or `data-theme` on <html>. The class names below are public and keep their meaning. It has no fonts: without Inter installed the page uses the system font.',
    props: [
      { name: 'Classes', rows: [
        ['pv-auth', 'body or main', '—', 'The page: one centred column.'],
        ['pv-auth-card', 'section', '—', 'The card. Add pv-wide for 408px, pv-center for a message.'],
        ['pv-auth-head, pv-auth-title, pv-auth-sub', 'div, h1, p', '—', 'The heading and the line under it.'],
        ['pv-auth-foot', 'p', '—', 'The line under the card.'],
        ['pv-field, pv-field-row, pv-lbl, pv-in, pv-hint, pv-field-error', 'div, div, label, input, span', '—', 'A field. aria-invalid="true" on the input marks it.'],
        ['pv-check', 'label', '—', 'Around a checkbox and its text.'],
        ['pv-code-in', 'input', '—', 'With pv-in: a one-time code in one field.'],
        ['pv-btn', 'button or a', '—', 'Primary; pv-btn2 in its place is secondary. Add pv-btn-block for full width, pv-sm for small.'],
        ['pv-alert', 'div', '—', 'With pv-alert-error, pv-alert-ok, pv-alert-warn or pv-alert-info.'],
        ['pv-or', 'div', '—', 'A rule with words in it: “or”.'],
      ] },
    ] },
  { slug: 'tokens', title: 'Token reference', group: 'Foundations', render: TokensPage, imports: ['TOKENS'],
    summary: 'Every token the kit reads, with its light and dark value or its default, generated from the stylesheets.' },
  { slug: 'theme-inspector', title: 'Theme inspector', group: 'Foundations', render: InspectorPage, wide: true,
    summary: 'Change any token and watch the components follow, in light or dark. Copy the result as a defineTheme call.' },
  { slug: 'typography', title: 'Typography', group: 'Foundations', render: TypographyPage,
    summary: 'Porcelain uses Inter and Dusk Manrope, both with IBM Plex Mono for codes and IDs. Fonts, weights and heading style are theme tokens.' },
  { slug: 'icons', title: 'Icons', group: 'Foundations', render: IconsPage,
    summary: 'Inline stroke icons drawn on a 24px grid with a 1.8px stroke and round caps. They follow currentColor.' },
  { slug: 'css-classes', title: 'CSS classes', group: 'Foundations', render: CssClassesPage,
    summary: 'The classes behind the components are public, for markup no component covers. Prefer the components. Every class starts with `pv-`, so it never clashes with an app’s own.' },
];
