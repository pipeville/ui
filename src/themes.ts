// The kit's two built-in themes. Porcelain is what the CSS draws with no theme at all; Dusk is a complete
// second look. Either one is a starting point: defineTheme({ extends: dusk, tokens: { … } }).
import { defineTheme, makeTheme, type PipevilleTheme } from './theme-core.js';
import { TOKENS } from './tokens.generated.js';

const ld = (light: string, dark: string) => ({ light, dark });

/**
 * Dusk: soft monochrome. The accent is ink, layers are told apart by tone and shadow instead of borders, text is
 * lighter in weight, and everything has more room. Manrope, round controls. Light and dark, like Porcelain. Only
 * status colours and the later chart series carry a hue.
 * Load its font with `@pipeville/ui/fonts.css` (it carries both themes' fonts).
 */
export const dusk: PipevilleTheme = defineTheme({
  tokens: {
    '--font-sans': "'Manrope Variable', Manrope, system-ui, -apple-system, 'Segoe UI', sans-serif",

    '--bg': ld('#F5F5F3', '#0C0C0D'),
    '--bg-app': ld('#F8F8F6', '#0E0E0F'),
    '--surface': ld('#FFFFFF', '#17171A'),
    '--surface-2': ld('#F7F7F5', '#131315'),
    '--surface-3': ld('#EFEFEC', '#232327'),
    '--surface-sunk': ld('#F3F3F0', '#111113'),
    '--border': 'transparent',
    '--border-strong': ld('#E2E2DE', '#333339'),
    '--border-hover': ld('#CFCFCA', '#46464D'),
    '--divider': 'transparent',

    '--text': ld('#2A2A2E', '#E6E6E9'),
    '--text-2': ld('#4A4A50', '#C6C6CB'),
    '--muted': ld('#626268', '#A3A3AA'),
    '--faint': ld('#68686E', '#9B9BA3'),
    '--ghost': ld('#8E8E94', '#77777F'),

    '--accent': ld('#2A2A2E', '#E6E6E9'),
    '--accent-hover': ld('#55555B', '#FFFFFF'),
    '--accent-soft': ld('#EBEBE8', 'rgba(255, 255, 255, 0.11)'),
    '--accent-tint': ld('#F5F5F2', 'rgba(255, 255, 255, 0.06)'),
    '--accent-border': ld('#D6D6D1', 'rgba(255, 255, 255, 0.17)'),
    '--focus-ring': ld('rgba(42, 42, 46, 0.12)', 'rgba(255, 255, 255, 0.16)'),

    '--primary-bg': ld('#2A2A2E', '#E6E6E9'),
    '--primary-fg': ld('#FFFFFF', '#17171A'),

    '--danger': ld('#A33A2E', '#F2A097'),
    '--danger-ring': ld('#CF6256', '#E0796E'),
    '--danger-strong': ld('#B9473A', '#C4493C'),
    '--danger-soft': ld('#FBF1EF', 'rgba(242, 160, 151, 0.11)'),
    '--danger-border': 'transparent',
    '--danger-divider': 'transparent',
    '--danger-focus': ld('rgba(207, 98, 86, 0.14)', 'rgba(242, 160, 151, 0.18)'),

    '--ok': ld('#2F6549', '#93CDB0'),
    '--ok-dot': ld('#4B9270', '#6DB893'),
    '--ok-strong': ld('#38765A', '#35775A'),
    '--ok-soft': ld('#EFF5F1', 'rgba(147, 205, 176, 0.12)'),
    '--ok-border': 'transparent',

    '--warn': ld('#865A1C', '#E2BD85'),
    '--warn-soft': ld('#FAF4E9', 'rgba(226, 189, 133, 0.12)'),

    '--shadow-card': '0 1px 2px light-dark(rgba(42, 42, 46, 0.03), rgba(0, 0, 0, 0.3)), 0 16px 40px light-dark(rgba(42, 42, 46, 0.05), rgba(0, 0, 0, 0.25))',
    '--shadow-pop': '0 2px 6px light-dark(rgba(42, 42, 46, 0.05), rgba(0, 0, 0, 0.4)), 0 24px 60px light-dark(rgba(42, 42, 46, 0.14), rgba(0, 0, 0, 0.6))',
    '--shadow-seg': '0 1px 4px light-dark(rgba(42, 42, 46, 0.09), rgba(0, 0, 0, 0.4))',

    '--weight-medium': '500',
    '--weight-semibold': '500',

    '--r-xs': '6px',
    '--r-sm': '10px',
    '--r-md': '14px',
    '--r-lg': '18px',
    '--r-xl': '24px',
    '--r-2xl': '28px',

    '--chart-1': ld('#3A3A40', '#D6D6DA'),
    '--chart-1-active': ld('#111113', '#FFFFFF'),
    '--chart-1-fill': ld('rgba(58, 58, 64, 0.07)', 'rgba(214, 214, 218, 0.12)'),
    '--chart-2': ld('#D3D3CE', '#3F3F46'),
    '--chart-2-active': ld('#A9A9A4', '#5C5C64'),
    '--chart-bad': ld('#CF6256', '#E0796E'),
    '--chart-bad-fill': ld('rgba(207, 98, 86, 0.08)', 'rgba(224, 121, 110, 0.14)'),
    '--chart-cursor': ld('rgba(42, 42, 46, 0.04)', 'rgba(255, 255, 255, 0.05)'),
    // The main series is ink. The rest are muted hues, because greys alone can't tell six series apart.
    '--series-1': ld('#3A3A40', '#D6D6DA'),
    '--series-2': ld('#E07B4F', '#D9764C'),
    '--series-3': ld('#3FA58C', '#35A088'),
    '--series-4': ld('#C99A2E', '#BD8F2A'),
    '--series-5': ld('#D9789F', '#CC6B93'),
    '--series-6': ld('#4F7FC4', '#5686CC'),
    '--ramp-0': ld('#F3F3F0', '#1D1D20'),
    '--ramp-1': ld('#DEDEDA', '#303035'),
    '--ramp-2': ld('#BDBDB9', '#4A4A51'),
    '--ramp-3': ld('#8B8B8B', '#77777F'),
    '--ramp-4': ld('#55555B', '#ABABB2'),
    '--ramp-5': ld('#2A2A2E', '#E6E6E9'),
  },
  components: {
    link: { decoration: 'underline', underline: 'color-mix(in srgb, currentColor 30%, transparent)' },
    control: { height: '44px', 'height-md': '42px', 'height-sm': '36px', 'height-xs': '32px', 'height-lg': '50px', 'height-xl': '60px', 'pad-sm': '15px', 'pad-xs': '12px', 'pad-lg': '26px', 'pad-xl': '32px' },
    label: { gap: '8px', weight: '500', color: 'var(--text-2)' },
    input: { radius: 'var(--r-md)', border: 'transparent', bg: ld('rgba(42, 42, 46, 0.055)', 'rgba(255, 255, 255, 0.06)'), 'pad-x': '16px' },
    textarea: { 'pad-y': '12px' },
    code: { 'input-border': 'transparent', 'input-bg': ld('rgba(42, 42, 46, 0.055)', 'rgba(255, 255, 255, 0.06)') },
    btn: { radius: '999px', 'pad-x': '22px', 'secondary-pad-x': '20px', 'danger-pad-x': '20px', 'secondary-border': 'transparent', 'secondary-bg': 'var(--surface-3)', 'secondary-hover-bg': 'var(--border-strong)', 'secondary-hover-border': 'transparent', 'destructive-border': 'transparent', 'xl-radius': '999px', weight: '500' },
    'icon-btn': { size: '32px', radius: '999px' },
    chip: { radius: '999px', border: 'transparent', pad: '2px 10px' },
    pill: { pad: '3px 11px', weight: '500' },
    kbd: { border: 'transparent', bg: 'var(--surface-3)' },
    brand: { 'tag-border': 'transparent', 'tag-bg': 'var(--surface-3)' },
    card: { 'border-width': '0px', shadow: 'var(--shadow-card)', radius: 'var(--r-xl)', 'pad-x': '28px', 'pad-x-lg': '28px', 'body-pad': '20px 28px', 'head-pad-y': '20px', 'head-pad-y-lg': '26px', 'row-pad-y': '15px', 'row-pad-y-lg': '19px', 'row-gap': '16px', 'foot-bg': 'transparent' },
    stats: { 'border-width': '0px' },
    panel: { border: 'transparent', radius: 'var(--r-lg)', pad: '16px 20px' },
    empty: { pad: '48px 28px', 'icon-bg': 'var(--surface-3)' },
    seg: { radius: '999px', 'item-radius': '999px', pad: '4px', 'item-pad': '7px 16px', 'sm-radius': '999px', 'sm-item-radius': '999px', 'sm-item-pad': '4px 12px', 'selected-bg': ld('#FFFFFF', '#38383E') },
    switch: { 'on-bg': 'var(--accent)', 'thumb-on-bg': ld('#FFFFFF', '#17171A'), 'track-bg': ld('#D9D9D4', '#3C3C43') },
    check: { accent: 'var(--accent)' },
    table: { border: 'transparent', 'head-bg': 'transparent', 'head-pad-y': '14px', 'row-pad': '15px 24px', gap: '16px', 'row-hover-bg': 'var(--surface-2)', 'dim-bg': 'transparent' },
    dialog: { border: 'transparent', backdrop: 'rgba(20, 20, 22, 0.36)', radius: 'var(--r-2xl)', 'pad-x': '32px', 'head-pad-top': '30px', 'head-gap': '8px', 'body-pad-y': '20px', 'body-gap': '20px', 'foot-pad-top': '16px', 'foot-pad-bottom': '28px', 'title-size': '20px' },
    drawer: { 'pad-x': '28px', 'head-height': '68px' },
    popover: { border: 'transparent', pad: '8px', 'item-radius': '10px', 'item-pad': '9px 13px', 'form-pad': '18px' },
    menu: { border: 'transparent', pad: '8px', 'item-radius': '10px', 'item-pad': '10px 13px' },
    toast: { radius: '999px', pad: '12px 22px' },
    tooltip: { radius: '10px', pad: '7px 12px' },
    nav: { height: '40px', 'height-dense': '34px', 'pad-x': '14px', radius: '999px', 'active-bg': 'var(--surface-3)', 'active-ring': 'transparent', 'active-fg': 'var(--text)', 'active-weight': '500', 'hover-bg': 'var(--surface-3)' },
    side: { pad: '28px 18px', gap: '24px', bg: 'var(--surface-2)', border: 'transparent', 'panel-pad': '22px', 'panel-head-height': '64px' },
    rail: { border: 'transparent' },
    topbar: { border: 'transparent', pad: '18px 36px', bg: 'transparent' },
    page: { pad: '56px 28px 80px', gap: '28px', 'title-size': '30px' },
    main: { pad: '44px 52px 72px', 'pad-mobile': '24px 18px 48px', gap: '28px' },
    auth: { 'card-border': 'transparent', 'card-pad': '40px', 'card-gap': '26px', 'title-size': '26px' },
    heading: { weight: '500', tracking: '-0.03em', 'xl-size': '34px', 'lg-size': '28px', 'md-size': '22px' },
    stat: { 'value-weight': '400', 'value-tracking': '-0.035em', 'highlight-bg': 'var(--accent)', 'highlight-fg': 'var(--primary-fg)' },
    eyebrow: { transform: 'none', tracking: '0', size: 'var(--text-sm)', weight: '500' },
    form: { 'grid-gap': '20px', 'grid-row-gap': '22px' },
    cal: { radius: '999px', 'selected-fg': 'var(--primary-fg)' },
    board: { 'col-border': 'transparent', 'card-border': 'transparent', 'col-bg': ld('#EFEFEC', '#17171A'), 'card-bg': ld('#FFFFFF', '#29292E') },
    alert: { radius: 'var(--r-md)', pad: '14px 18px' },
    info: { border: 'transparent', soft: 'var(--surface-3)' },
    warn: { border: 'transparent' },
    alt: { bg: 'var(--surface-3)' },
    file: { bg: 'var(--surface-3)' },
    step: { 'mark-border': 'transparent', 'mark-bg': 'var(--surface-3)', line: 'var(--border-strong)' },
    radio: { 'card-border': 'transparent', 'card-bg': 'var(--surface-3)', 'card-hover-bg': 'var(--accent-soft)', 'card-pad': '16px 18px' },
    ftrig: { radius: '999px', border: 'transparent', bg: 'var(--surface-3)', 'hover-border': 'transparent', 'open-bg': 'var(--border-strong)', 'set-border': 'transparent', 'set-bg': ld('#E2E2DE', 'rgba(255, 255, 255, 0.18)'), 'set-fg': 'var(--text)', 'pad-x': '15px' },
    fchip: { pad: '0 4px 0 12px', 'label-opacity': '1' },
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
