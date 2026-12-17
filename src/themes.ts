// The kit's two built-in themes. Porcelain is what the CSS draws with no theme at all; Dusk is a complete
// second look. Either one is a starting point: defineTheme({ extends: dusk, tokens: { … } }).
import { defineTheme, makeTheme, type PipevilleTheme } from './theme-core.js';
import { TOKENS } from './tokens.generated.js';

const ld = (light: string, dark: string) => ({ light, dark });

/**
 * Dusk: indigo evening with a lavender accent and coral for alerts. Manrope, pill-shaped controls, no borders
 * around cards and tables (layers are told apart by tone), soft deep shadows. Light and dark, like Porcelain.
 * Load its font with `@pipeville/ui/fonts.css` (it carries both themes' fonts).
 */
export const dusk: PipevilleTheme = defineTheme({
  tokens: {
    '--font-sans': "'Manrope Variable', Manrope, system-ui, -apple-system, 'Segoe UI', sans-serif",

    '--bg': ld('#F6F4FF', '#120F24'),
    '--bg-app': ld('#FAF9FF', '#141127'),
    '--surface': ld('#FFFFFF', '#1D1936'),
    '--surface-2': ld('#F3F0FF', '#191530'),
    '--surface-3': ld('#ECE8FB', '#29234A'),
    '--surface-sunk': ld('#F1EEFB', '#100D20'),
    '--border': ld('#E6E1F8', '#2A2449'),
    '--border-strong': ld('#DAD3F3', '#342D58'),
    '--border-hover': ld('#C4BAEA', '#4A4178'),
    '--divider': ld('#EFEBFB', '#241F40'),

    '--text': ld('#1E1940', '#EEEBFF'),
    '--text-2': ld('#3D3766', '#D6D1F2'),
    '--muted': ld('#5A5480', '#B3ADD6'),
    '--faint': ld('#6E6894', '#9A93C4'),
    '--ghost': ld('#8F89B2', '#7E77A8'),

    '--accent': ld('#6A52E0', '#B9A7FF'),
    '--accent-hover': ld('#5440C4', '#D3C7FF'),
    '--accent-soft': ld('#EFEBFF', 'rgba(185, 167, 255, 0.16)'),
    '--accent-tint': ld('#F6F3FF', 'rgba(185, 167, 255, 0.08)'),
    '--accent-border': ld('#D6CCFF', 'rgba(185, 167, 255, 0.36)'),
    '--focus-ring': ld('rgba(106, 82, 224, 0.18)', 'rgba(185, 167, 255, 0.28)'),

    '--primary-bg': ld('#6A52E0', '#B9A7FF'),
    '--primary-fg': ld('#FFFFFF', '#17122B'),

    '--danger': ld('#B23A1E', '#FF9E80'),
    '--danger-ring': ld('#E0633F', '#FF8A66'),
    '--danger-strong': ld('#D2512F', '#E8664A'),
    '--danger-soft': ld('#FFF1EC', 'rgba(255, 158, 128, 0.12)'),
    '--danger-border': ld('#FFD3C4', 'rgba(255, 158, 128, 0.34)'),
    '--danger-divider': ld('#FFE3D9', 'rgba(255, 158, 128, 0.18)'),
    '--danger-focus': ld('rgba(224, 99, 63, 0.14)', 'rgba(255, 158, 128, 0.2)'),

    '--ok': ld('#12704F', '#86E0C0'),
    '--ok-dot': ld('#1F9A6C', '#5FD0A8'),
    '--ok-soft': ld('#E8F8F1', 'rgba(134, 224, 192, 0.14)'),
    '--ok-border': ld('#BDE9D6', 'rgba(134, 224, 192, 0.32)'),

    '--warn': ld('#94600A', '#F5C97A'),
    '--warn-soft': ld('#FFF6E3', 'rgba(245, 201, 122, 0.13)'),

    '--shadow-card': '0 1px 2px light-dark(rgba(30, 25, 64, 0.04), rgba(5, 3, 20, 0.3)), 0 16px 36px light-dark(rgba(30, 25, 64, 0.06), rgba(5, 3, 20, 0.35))',
    '--shadow-pop': '0 2px 6px light-dark(rgba(30, 25, 64, 0.06), rgba(5, 3, 20, 0.4)), 0 24px 56px light-dark(rgba(30, 25, 64, 0.16), rgba(5, 3, 20, 0.6))',
    '--shadow-seg': '0 1px 3px light-dark(rgba(30, 25, 64, 0.1), rgba(5, 3, 20, 0.45))',

    '--weight-medium': '600',
    '--weight-semibold': '700',

    '--r-xs': '6px',
    '--r-sm': '10px',
    '--r-md': '14px',
    '--r-lg': '18px',
    '--r-xl': '22px',
    '--r-2xl': '26px',

    '--chart-1': ld('#6A52E0', '#B9A7FF'),
    '--chart-1-active': ld('#5440C4', '#D3C7FF'),
    '--chart-1-fill': ld('rgba(106, 82, 224, 0.1)', 'rgba(185, 167, 255, 0.16)'),
    '--chart-2': ld('#D6CCFF', '#3A3266'),
    '--chart-2-active': ld('#A996F5', '#544A8E'),
    '--chart-bad': ld('#D2512F', '#FF9E80'),
    '--chart-bad-fill': ld('rgba(210, 81, 47, 0.08)', 'rgba(255, 158, 128, 0.14)'),
    '--chart-cursor': ld('rgba(30, 25, 64, 0.05)', 'rgba(238, 235, 255, 0.05)'),
    '--series-1': ld('#6A52E0', '#9887EF'),
    '--series-2': ld('#00B894', '#00A888'),
    '--series-3': ld('#F47230', '#E76624'),
    '--series-4': ld('#257DE0', '#338CED'),
    '--series-5': ld('#EE7FAC', '#E24D8B'),
    '--series-6': ld('#008A17', '#0AAC23'),
    '--ramp-0': ld('#F3F0FF', '#1E1A38'),
    '--ramp-1': ld('#DCD3FF', '#2E2858'),
    '--ramp-2': ld('#BCAEFA', '#463D82'),
    '--ramp-3': ld('#9580F0', '#6E5FC0'),
    '--ramp-4': ld('#6A52E0', '#B9A7FF'),
    '--ramp-5': ld('#4A36B8', '#DCD2FF'),
  },
  components: {
    label: { weight: '600' },
    input: { radius: 'var(--r-md)', border: ld('#E6E1F8', '#2E2850'), bg: ld('#FAF9FF', '#191530'), 'pad-x': '16px' },
    btn: { radius: '999px', 'pad-x': '18px', 'secondary-pad-x': '16px', 'danger-pad-x': '16px', 'secondary-border': 'transparent', 'secondary-bg': 'var(--surface-3)', 'secondary-hover-bg': 'var(--border-strong)', 'secondary-hover-border': 'transparent', weight: '600', 'danger-bg': ld('#C2441F', '#FF9E80'), 'danger-fg': ld('#FFFFFF', '#2A0F07') },
    'icon': { 'btn-radius': '999px' },
    chip: { radius: '999px', border: 'transparent', pad: '1px 9px' },
    card: { 'border-width': '0px', shadow: 'var(--shadow-card)', 'pad-x': '22px', 'pad-x-lg': '28px', 'head-pad-y': '18px', 'head-pad-y-lg': '22px', 'row-pad-y': '14px', 'foot-bg': 'var(--surface-2)' },
    stats: { 'border-width': '0px' },
    panel: { border: 'transparent', radius: 'var(--r-lg)' },
    seg: { radius: '999px', 'item-radius': '999px', pad: '4px', 'item-pad': '6px 14px', 'sm-radius': '999px', 'sm-item-radius': '999px', 'sm-item-pad': '3px 11px' },
    switch: { 'on-bg': 'var(--accent)', 'thumb-on-bg': ld('#FFFFFF', '#17122B'), 'track-bg': ld('#D6CFF2', '#3A3266') },
    check: { accent: 'var(--accent)' },
    table: { border: 'transparent', 'head-bg': 'transparent', 'row-pad': '13px 20px', 'row-hover-bg': 'var(--surface-2)' },
    dialog: { border: 'transparent', backdrop: 'rgba(10, 8, 26, 0.5)', 'pad-x': '26px' },
    popover: { border: 'transparent', 'item-radius': '10px' },
    menu: { border: 'transparent', 'item-radius': '10px' },
    toast: { radius: '999px', pad: '10px 18px', 'err-bg': ld('#C2441F', '#FF9E80'), 'err-fg': ld('#FFFFFF', '#2A0F07') },
    tooltip: { radius: '10px' },
    pill: { pad: '2px 10px', weight: '600' },
    nav: { radius: '999px', 'active-bg': 'var(--accent-soft)', 'active-ring': 'transparent', 'active-fg': ld('#5440C4', '#D3C7FF'), 'active-weight': '600', 'active-count-fg': ld('#5440C4', '#D3C7FF'), 'hover-bg': 'var(--surface-3)' },
    side: { bg: 'var(--surface-2)', border: 'transparent' },
    topbar: { border: 'transparent' },
    auth: { 'card-border': 'transparent', 'card-pad': '32px' },
    heading: { weight: '700', tracking: '-0.025em' },
    stat: { 'value-weight': '700', 'value-tracking': '-0.03em', 'highlight-bg': 'var(--accent)', 'highlight-fg': 'var(--primary-fg)' },
    eyebrow: { transform: 'none', tracking: '0', size: 'var(--text-sm)', weight: '600' },
    cal: { radius: '999px', 'selected-fg': 'var(--primary-fg)' },
    board: { 'col-border': 'transparent', 'card-border': 'transparent', 'col-bg': 'var(--surface-2)' },
    alert: { radius: 'var(--r-md)' },
    empty: { 'icon-bg': 'var(--accent-soft)' },
    ftrig: { radius: '999px', border: 'transparent', bg: 'var(--surface-3)', 'hover-border': 'transparent', 'open-bg': 'var(--border-strong)', 'set-border': 'transparent', 'set-bg': ld('#E6DFFF', 'rgba(185, 167, 255, 0.26)'), 'set-fg': ld('#4A36B8', '#D9CFFF'), 'pad-x': '14px' },
    fchip: { pad: '0 4px 0 12px' },
    fadd: { 'border-style': 'solid' },
  },
});

/** What Porcelain (the kit's CSS) uses for one token: its declared value, else the fallback at its use site. */
function porcelainValue(name: string): string | undefined {
  const t = TOKENS.find((x) => x.name === name);
  if (!t) return undefined;
  if (t.light !== undefined && t.dark !== undefined) return `light-dark(${t.light}, ${t.dark})`;
  return t.value ?? t.fallback;
}

/**
 * Porcelain: the kit's own look (the CSS with no theme applied). As a theme object it sets every token Dusk
 * changes back to Porcelain's value, so it can start an app theme (`extends: porcelain`) or bring Porcelain
 * back inside a Dusk app with ThemeScope.
 */
export const porcelain: PipevilleTheme = makeTheme(
  Object.fromEntries(Object.keys(dusk.vars).map((k) => [k, porcelainValue(k)]).filter((e): e is [string, string] => e[1] !== undefined)),
);

/** The built-in themes by name, for theme pickers. */
export const themes = { porcelain, dusk } as const;
export type ThemeName = keyof typeof themes;
