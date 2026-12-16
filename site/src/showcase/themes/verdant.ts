import { defineTheme } from '@pipeville/ui';

// Verdant: plant care. Moss and terracotta on warm linen, pill-shaped everything, roomy.
export const verdant = defineTheme({
  tokens: {
    '--surface': { light: '#FBF7EF', dark: '#1A1D16' },
    '--surface-3': { light: '#EFE8D8', dark: '#262A20' },
    '--border': { light: '#E2D8C2', dark: '#33382B' },
    '--border-strong': { light: '#D3C6A8', dark: '#424938' },
    '--text': { light: '#2E3A23', dark: '#E8EBDD' },
    '--muted': { light: '#6B7460', dark: '#A8AF98' },
    '--accent': { light: '#B85C38', dark: '#E59670' },
    '--primary-bg': { light: '#4F6B32', dark: '#A9C77E' },
    '--primary-fg': { light: '#FBF7EF', dark: '#18200F' },
    '--focus-ring': 'rgba(79, 107, 50, 0.25)',
  },
  components: {
    control: { radius: '999px', height: '44px' },
    card: { radius: '32px', 'pad-x': '24px', 'row-pad-y': '16px', border: 'transparent', shadow: { light: '0 2px 0 #E2D8C2', dark: '0 2px 0 #0D0F0A' } },
    chip: { font: 'inherit', radius: '999px', bg: { light: '#E6EED9', dark: '#2A3320' }, fg: { light: '#4F6B32', dark: '#C6DDA6' }, border: 'transparent' },
    pill: { 'warn-bg': { light: '#F6E1D3', dark: '#3A261C' }, 'warn-fg': { light: '#B85C38', dark: '#F0A884' } },
    switch: { 'on-bg': { light: '#4F6B32', dark: '#A9C77E' } },
    heading: { weight: '700' },
    label: { color: { light: '#6B7460', dark: '#A8AF98' } },
  },
});
