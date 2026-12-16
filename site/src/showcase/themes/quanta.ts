import { defineTheme } from '@pipeville/ui';

// Quanta: lab sample tracker. Clinical: pure white, cold steel, tiny type, compact controls, 2px corners.
export const quanta = defineTheme({
  tokens: {
    '--surface': { light: '#FFFFFF', dark: '#0B1015' },
    '--surface-2': { light: '#F5F8FA', dark: '#10171E' },
    '--surface-3': { light: '#EAF0F4', dark: '#16202A' },
    '--border': { light: '#D5DEE5', dark: '#1F2B37' },
    '--divider': { light: '#E6ECF0', dark: '#18232D' },
    '--text': { light: '#16232E', dark: '#DCE6EE' },
    '--muted': { light: '#5B6D7B', dark: '#8A9CAB' },
    '--accent': { light: '#0A66C2', dark: '#5AA9F0' },
    '--primary-bg': { light: '#0A66C2', dark: '#5AA9F0' },
    '--primary-fg': { light: '#FFFFFF', dark: '#061420' },
    '--text-xs': '10.5px', '--text-sm': '11.5px', '--text-base': '12.5px', '--text-md': '13.5px',
    '--r-sm': '2px', '--r-md': '2px', '--r-xl': '3px',
  },
  components: {
    control: { height: '28px', 'height-sm': '24px', 'height-xs': '22px' },
    btn: { 'pad-x': '10px', 'secondary-pad-x': '10px', weight: '600' },
    card: { 'pad-x': '12px', 'head-pad-y': '8px', 'row-pad-y': '6px', 'title-size': '11px', 'title-weight': '700' },
    kv: { 'key-width': '88px', 'key-color': { light: '#5B6D7B', dark: '#8A9CAB' } },
    alert: { radius: '2px', pad: '6px 8px' },
    eyebrow: { size: '10px', tracking: '0.12em', color: { light: '#0A66C2', dark: '#5AA9F0' } },
    heading: { 'sm-size': '13px', tracking: '0' },
  },
});
