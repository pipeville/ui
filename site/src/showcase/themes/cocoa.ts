import { defineTheme } from '@pipeville/ui';

// Cocoa Club: coffee order. Espresso on latte, caramel accent, thick borders, chunky buttons.
export const cocoa = defineTheme({
  tokens: {
    '--surface': { light: '#F6EADB', dark: '#231812' },
    '--surface-3': { light: '#EAD7C0', dark: '#33241A' },
    '--border': { light: '#3B2418', dark: '#C9A27E' },
    '--border-strong': { light: '#3B2418', dark: '#C9A27E' },
    '--divider': { light: '#E0CBB1', dark: '#3A2A1E' },
    '--text': { light: '#3B2418', dark: '#F3E3D1' },
    '--muted': { light: '#7A5A45', dark: '#C9A27E' },
    '--accent': { light: '#C77B30', dark: '#E8A45F' },
    '--primary-bg': { light: '#3B2418', dark: '#E8A45F' },
    '--primary-fg': { light: '#F6EADB', dark: '#231812' },
    '--focus-ring': 'rgba(199, 123, 48, 0.3)',
  },
  components: {
    card: { radius: '22px', 'border-width': '2px', shadow: { light: '6px 6px 0 #3B2418', dark: '6px 6px 0 #0E0907' } },
    btn: { height: '48px', radius: '14px', weight: '800', size: '15px', 'border-width': '2px', shadow: { light: '3px 3px 0 #C77B30', dark: '3px 3px 0 #000' } },
    icon: { 'btn-size': '34px', 'btn-radius': '10px', 'btn-fg': { light: '#3B2418', dark: '#F3E3D1' }, 'btn-hover-bg': { light: '#EAD7C0', dark: '#33241A' } },
    input: { border: { light: '#3B2418', dark: '#C9A27E' }, bg: { light: '#FFF8EF', dark: '#1A110C' }, radius: '12px' },
    heading: { weight: '800', tracking: '-0.03em' },
    eyebrow: { color: { light: '#C77B30', dark: '#E8A45F' } },
  },
});
