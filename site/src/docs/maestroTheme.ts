import { defineTheme } from '@pipeville/ui';

// The Maestro look as a Pipeville theme: near-black, a white accent, blue for selection. It pins the dark scheme
// (Maestro has no light mode). Put it in @maestro/ui and pass it to UIProvider `theme`.
const blue = '#60a5fa';
const blueSoft = 'rgba(96, 165, 250, 0.12)';

export const maestro = defineTheme({
  scheme: 'dark',
  tokens: {
    '--font-sans': "'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif",
    '--font-mono': "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",

    '--bg': '#0c0c0d',
    '--bg-app': '#0c0c0d',
    '--surface': '#141416',
    '--surface-2': '#0c0c0d',
    '--surface-3': '#1c1c1f',
    '--surface-sunk': '#101012',
    '--border': '#2a2a2e',
    '--border-strong': '#2e2e33',
    '--border-hover': '#3a3a40',
    '--divider': '#1f1f23',

    '--text': '#ededee',
    '--text-2': '#d4d4d8',
    '--muted': '#9a9aa1',
    '--faint': '#8b8b93',
    '--ghost': '#6e6e76',

    '--accent': '#f2f2f2',
    '--accent-hover': '#ffffff',
    '--accent-soft': 'rgba(255, 255, 255, 0.08)',
    '--accent-tint': 'rgba(255, 255, 255, 0.04)',
    '--accent-border': 'rgba(255, 255, 255, 0.24)',
    '--focus-ring': 'rgba(255, 255, 255, 0.22)',
    '--primary-bg': '#ededee',
    '--primary-fg': '#0c0c0d',

    '--ok': '#4ade80',
    '--ok-dot': '#4ade80',
    '--ok-soft': 'rgba(74, 222, 128, 0.12)',
    '--ok-border': 'rgba(74, 222, 128, 0.32)',
    '--warn': '#fbbf24',
    '--warn-soft': 'rgba(251, 191, 36, 0.12)',
    '--danger': '#f87171',
    '--danger-ring': '#f87171',
    '--danger-strong': '#dc4c4c',
    '--danger-soft': 'rgba(248, 113, 113, 0.1)',
    '--danger-border': 'rgba(248, 113, 113, 0.35)',
    '--danger-divider': 'rgba(248, 113, 113, 0.18)',
    '--danger-focus': 'rgba(248, 113, 113, 0.2)',

    '--r-lg': '10px',
    '--r-xl': '12px',
  },
  components: {
    rail: { bg: '#0c0c0d', 'bar-bg': 'rgba(12, 12, 13, 0.95)', 'item-fg': '#8b8b93', 'item-active-bg': '#1c1c1f', 'badge-bg': '#f2f2f2', 'badge-fg': '#0c0c0d', 'item-drop-bg': blueSoft, 'item-drop-border': blue },
    tile: { 'hover-bg': '#141416', 'media-bg': '#1c1c1f', 'selected-bg': 'rgba(96, 165, 250, 0.1)', 'selected-border': blue, 'focus-border': blue, 'check-fg': '#0c0c0d', 'stack-count-bg': blue, 'stack-count-fg': '#0c0c0d' },
    marquee: { border: blue, bg: 'rgba(96, 165, 250, 0.1)' },
    drop: { border: blue, 'border-over': blue, bg: blueSoft },
    selection: { 'bar-bg': 'rgba(20, 20, 22, 0.95)' },
  },
  // Maestro's own colours that the kit has no role for, for its own CSS.
  vars: { '--claude': '#d97757' },
});
