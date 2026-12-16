import { defineTheme } from '@pipeville/ui';

// Tidepool: surf forecast. Deep water, foam text, sea-glass accent, everything round and soft.
export const tidepool = defineTheme({
  tokens: {
    '--font-sans': "ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, sans-serif",
    '--surface': { light: '#0E4C5A', dark: '#06232B' },
    '--surface-3': { light: '#17606F', dark: '#0C3640' },
    '--border': { light: '#1F7282', dark: '#124754' },
    '--divider': { light: '#1A6676', dark: '#0F3C47' },
    '--text': '#ECFBF8',
    '--muted': '#9FD6D0',
    '--faint': '#7CC2BC',
    '--accent': '#7FF0D6',
    '--chart-1': '#7FF0D6',
    '--chart-1-fill': 'rgba(127, 240, 214, 0.18)',
    '--r-sm': '12px',
    '--r-md': '16px',
  },
  components: {
    card: { radius: '28px', border: 'transparent', shadow: '0 18px 40px -12px rgba(8, 60, 72, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)' },
    seg: { bg: 'rgba(0, 0, 0, 0.18)', radius: '999px', 'item-radius': '999px', 'item-color': '#9FD6D0', 'selected-bg': '#7FF0D6', 'selected-color': '#073B45', 'selected-shadow': '0 4px 14px rgba(127, 240, 214, 0.35)' },
    stat: { 'label-color': '#9FD6D0', 'value-color': '#FFFFFF', 'value-weight': '700' },
    heading: { weight: '700', tracking: '-0.01em' },
    eyebrow: { color: '#7FF0D6', tracking: '0.14em' },
  },
});
