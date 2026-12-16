import { defineTheme } from '@pipeville/ui';

// Neon Arcade: high scores. Always dark: violet-black, hot magenta and cyan, glow, monospace everywhere.
export const neon = defineTheme({
  scheme: 'dark',
  tokens: {
    '--font-sans': "'IBM Plex Mono', ui-monospace, monospace",
    '--surface': '#120822',
    '--surface-3': '#24113F',
    '--border': '#3B1E66',
    '--divider': '#2A1550',
    '--text': '#F6E9FF',
    '--muted': '#B79BD9',
    '--faint': '#8E70B8',
    '--accent': '#22F3FF',
    '--primary-bg': '#FF2BD6',
    '--primary-fg': '#16001A',
    '--r-sm': '2px', '--r-md': '3px', '--r-xl': '4px', '--r-pill': '3px',
  },
  components: {
    card: { border: '#FF2BD6', shadow: '0 0 0 1px #FF2BD6, 0 0 24px rgba(255, 43, 214, 0.45), inset 0 0 30px rgba(34, 243, 255, 0.06)' },
    btn: { shadow: '0 0 16px rgba(255, 43, 214, 0.7)', transform: 'uppercase', tracking: '0.18em', weight: '700', 'secondary-bg': 'transparent', 'secondary-border': '#22F3FF', 'secondary-fg': '#22F3FF' },
    avatar: { bg: '#22F3FF', fg: '#04161A', radius: '2px' },
    heading: { transform: 'uppercase', tracking: '0.16em', color: '#22F3FF', weight: '700' },
    eyebrow: { color: '#FF2BD6', tracking: '0.3em' },
    stat: { 'value-color': '#FF2BD6' },
  },
});
