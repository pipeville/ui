import { defineTheme } from '@pipeville/ui';

// Paperback: book club poll. Editorial newsprint, black ink, a red margin-note accent, serif headlines.
export const paperback = defineTheme({
  tokens: {
    '--surface': { light: '#F2F0EB', dark: '#17171A' },
    '--surface-3': { light: '#E4E1D9', dark: '#232327' },
    '--border': { light: '#111111', dark: '#D9D6CE' },
    '--border-strong': { light: '#111111', dark: '#D9D6CE' },
    '--divider': { light: '#CFCBC0', dark: '#34343A' },
    '--text': { light: '#111111', dark: '#ECEAE4' },
    '--muted': { light: '#555249', dark: '#A7A49B' },
    '--accent': { light: '#C8102E', dark: '#FF6B7A' },
    '--primary-bg': { light: '#111111', dark: '#ECEAE4' },
    '--primary-fg': { light: '#F2F0EB', dark: '#111111' },
    '--r-sm': '0px', '--r-md': '0px', '--r-xl': '0px', '--r-pill': '999px',
  },
  components: {
    card: { 'border-width': '0px', shadow: 'none', 'foot-bg': 'transparent', divider: { light: '#111111', dark: '#D9D6CE' } },
    heading: { font: "ui-serif, Georgia, 'Times New Roman', serif", weight: '800', tracking: '-0.03em', 'md-size': '26px', leading: '1.05' },
    eyebrow: { color: { light: '#C8102E', dark: '#FF6B7A' }, tracking: '0.18em', weight: '700' },
    btn: { 'link-fg': { light: '#C8102E', dark: '#FF6B7A' }, transform: 'uppercase', tracking: '0.1em', size: '12px', weight: '700' },
    check: { accent: { light: '#C8102E', dark: '#FF6B7A' } },
    avatar: { bg: { light: '#111111', dark: '#ECEAE4' }, fg: { light: '#F2F0EB', dark: '#111111' } },
  },
});
