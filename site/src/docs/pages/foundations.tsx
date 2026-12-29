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
