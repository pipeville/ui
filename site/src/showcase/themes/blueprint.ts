import { defineTheme } from '@pipeville/ui';

// Blueprint: deploy queue. Technical drawing: blueprint blue, white linework, monospace, uppercase labels.
export const blueprint = defineTheme({
  tokens: {
    '--font-sans': "'IBM Plex Mono', ui-monospace, monospace",
    '--surface': { light: '#0F4C9C', dark: '#0A2A57' },
    '--surface-3': { light: '#1A5BAE', dark: '#113A70' },
    '--border': 'rgba(255, 255, 255, 0.55)',
    '--divider': 'rgba(255, 255, 255, 0.25)',
    '--text': '#FFFFFF',
    '--muted': 'rgba(255, 255, 255, 0.72)',
    '--faint': 'rgba(255, 255, 255, 0.6)',
    '--accent': '#FFD84D',
    '--r-sm': '0px', '--r-md': '0px', '--r-lg': '0px', '--r-xl': '0px', '--r-pill': '0px',
  },
  components: {
    card: { border: '#FFFFFF' },
    board: { 'col-bg': 'transparent', 'col-border': 'rgba(255, 255, 255, 0.45)', 'col-over-bg': 'rgba(255, 216, 77, 0.12)', 'col-over-border': '#FFD84D', 'card-bg': 'rgba(255, 255, 255, 0.06)', 'card-border': 'rgba(255, 255, 255, 0.7)', 'card-shadow': 'none', 'card-lift-shadow': '4px 4px 0 #FFD84D', 'card-lift-rotate': '0deg', 'col-width': 'minmax(0, 1fr)' },
    pill: { 'ok-bg': 'transparent', 'ok-fg': '#7CF5B8', 'warn-bg': 'transparent', 'warn-fg': '#FFD84D', 'off-bg': 'transparent', 'off-fg': 'rgba(255, 255, 255, 0.72)' },
    heading: { transform: 'uppercase', tracking: '0.12em', weight: '600' },
    eyebrow: { color: '#FFD84D', tracking: '0.24em' },
  },
});
