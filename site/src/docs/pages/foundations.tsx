import { ColorsPage, CssClassesPage, IconsPage, TypographyPage } from '../Foundations';
import { InspectorPage, ThemingPage, TokensPage } from '../Theming';
import type { DocPage } from './types';

/** The "Foundations" pages, in sidebar order. */
export const foundations: DocPage[] = [
  { slug: 'colors', title: 'Colors & tokens', group: 'Foundations', render: ColorsPage,
    summary: 'Porcelain is a set of CSS custom properties with light and dark values. Components only use these tokens, so the theme switches without re-rendering.' },
  { slug: 'theming', title: 'Theming', group: 'Foundations', render: ThemingPage, wide: true,
    imports: ['porcelain', 'dusk', 'themes', 'defineTheme', 'ThemeScope', 'ThemeStyle', 'useThemeScope', 'themeId', 'appThemeCss', 'readToken', 'isDarkAt'],
    summary: 'Two built-in themes, Porcelain (the default) and Dusk, and how to re-theme an app, a subtree or a single component part. Base tokens, semantic colours and per-component tokens are all CSS variables, set with defineTheme, ThemeScope or plain CSS.' },
  { slug: 'theme-css', title: 'Static theme CSS', group: 'Foundations', imports: ['themeCss'], from: '@pipeville/ui/vite',
    summary: 'The app theme as a plain stylesheet, for pages React never renders: server error pages, OAuth callback errors, static HTML. A Vite plugin inlines it into index.html and emits it as a file; appThemeCss returns the same CSS for any other build step.',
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
    summary: 'Porcelain sets interface text in Inter and Dusk in Manrope; both use IBM Plex Mono for codes, IDs and meta. Fonts, weights and heading style are theme tokens, over a small, fixed type scale with size tokens and utility classes.' },
  { slug: 'icons', title: 'Icons', group: 'Foundations', render: IconsPage,
    summary: 'Inline stroke icons drawn on a 24px grid with a 1.8px stroke and round caps. They follow currentColor.' },
  { slug: 'css-classes', title: 'CSS classes', group: 'Foundations', render: CssClassesPage,
    summary: 'The classes behind the components are public too. Prefer the components (Chip, KeyValue, Table, SegmentedControl, Panel, IconTile…); the classes are for markup they don’t cover. Every class starts with `pv-`, so an app’s own `.card` or `.row` never meets the kit’s. Markup still on the names from before 0.15 (`.card`, `.row`) keeps working when the app imports `@pipeville/ui/legacy-classes.css` after styles.css; that file is deprecated and goes away in a later minor.' },
];
