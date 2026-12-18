import { defineTheme } from '@pipeville/ui';

// Solstice: meditation timer. Dusk lavender and peach, no lines, airy, light weights.
export const solstice = defineTheme({
  tokens: {
    '--surface': { light: '#F3ECFA', dark: '#1B1626' },
    '--surface-3': { light: '#FBE7DD', dark: '#2A2033' },
    '--border': 'transparent',
    '--divider': 'transparent',
    '--text': { light: '#4A3B63', dark: '#EADFF7' },
    '--muted': { light: '#72618C', dark: '#A999C2' },
    '--accent': { light: '#E58F73', dark: '#F2B59E' },
    '--primary-bg': { light: '#E58F73', dark: '#F2B59E' },
    '--primary-fg': { light: '#2A1810', dark: '#2A1810' },
    '--weight-medium': '400',
    '--weight-semibold': '300',
  },
  components: {
    card: { radius: '40px', 'pad-x': '32px', shadow: { light: '0 30px 60px -30px rgba(122, 86, 170, 0.45)', dark: '0 30px 60px -30px rgba(0, 0, 0, 0.8)' } },
    btn: { radius: '999px', 'pad-x': '28px', tracking: '0.08em', 'secondary-bg': 'transparent', 'secondary-fg': { light: '#72618C', dark: '#A999C2' } },
    seg: { bg: 'transparent', 'selected-bg': { light: '#FBE7DD', dark: '#2A2033' }, 'selected-shadow': 'none', 'selected-color': { light: '#B24521', dark: '#F2B59E' }, 'item-radius': '999px', 'item-pad': '6px 16px' },
    heading: { 'xl-size': '64px', weight: '200', tracking: '-0.04em', color: { light: '#6B4E94', dark: '#D7C4F2' } },
    eyebrow: { tracking: '0.4em', color: { light: '#72618C', dark: '#A999C2' }, weight: '400' },
  },
});
