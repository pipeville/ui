import { defineTheme } from '@pipeville/ui';

// Ledgerline: invoice approval. A banker's ledger: cream paper, ink green, serif, square corners, hairlines.
export const ledgerline = defineTheme({
  tokens: {
    '--font-sans': "ui-serif, Georgia, 'Times New Roman', serif",
    '--surface': { light: '#FBF6E9', dark: '#1D1B14' },
    '--surface-2': { light: '#F4ECD6', dark: '#24211A' },
    '--surface-3': { light: '#EFE5CA', dark: '#2B271E' },
    '--border': { light: '#2F4A3A', dark: '#5D7A66' },
    '--divider': { light: '#D8CCAA', dark: '#36322A' },
    '--text': { light: '#1F2A22', dark: '#EDE6D2' },
    '--muted': { light: '#5C6B5F', dark: '#A9A28C' },
    '--primary-bg': { light: '#1F4D36', dark: '#9CC9A9' },
    '--primary-fg': { light: '#FBF6E9', dark: '#13251A' },
    '--r-sm': '0px', '--r-md': '0px', '--r-lg': '0px', '--r-xl': '0px', '--r-pill': '0px',
  },
  components: {
    card: { 'border-width': '2px', 'title-weight': '700' },
    table: { 'head-bg': 'transparent', 'head-fg': { light: '#1F4D36', dark: '#9CC9A9' }, 'head-size': '11px', border: 'transparent', bg: 'transparent' },
    pill: { weight: '700', 'ok-bg': 'transparent', 'ok-fg': { light: '#1F4D36', dark: '#9CC9A9' }, 'warn-bg': 'transparent', 'warn-fg': { light: '#8A5A00', dark: '#E2B45C' }, 'bad-bg': 'transparent', 'bad-fg': { light: '#8B1E1E', dark: '#F08A7E' } },
    btn: { transform: 'uppercase', tracking: '0.12em', size: '11px', weight: '700', 'secondary-border': { light: '#1F2A22', dark: '#EDE6D2' } },
    heading: { font: "ui-serif, Georgia, serif", style: 'italic', weight: '600' },
    eyebrow: { tracking: '0.2em', color: { light: '#1F4D36', dark: '#9CC9A9' } },
  },
});
