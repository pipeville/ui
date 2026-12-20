// Placeholder pictures for the tile examples: a soft two-colour gradient with a shape, as an SVG data URL.
const PALETTES = [
  ['#f6d365', '#fda085'], ['#a1c4fd', '#c2e9fb'], ['#d4fc79', '#96e6a1'], ['#fbc2eb', '#a6c1ee'],
  ['#84fab0', '#8fd3f4'], ['#fccb90', '#d57eeb'], ['#e0c3fc', '#8ec5fc'], ['#f093fb', '#f5576c'],
  ['#4facfe', '#00f2fe'], ['#43e97b', '#38f9d7'], ['#fa709a', '#fee140'], ['#30cfd0', '#330867'],
];

export function art(seed: number): string {
  const [a, b] = PALETTES[seed % PALETTES.length]!;
  const shape = seed % 3 === 0
    ? '<circle cx="100" cy="92" r="42" fill="#fff" fill-opacity=".55"/>'
    : seed % 3 === 1
      ? '<rect x="58" y="52" width="84" height="84" rx="18" fill="#fff" fill-opacity=".5" transform="rotate(12 100 94)"/>'
      : '<path d="M100 44l48 84H52z" fill="#fff" fill-opacity=".5"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/>${shape}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export interface DemoSet { id: string; title: string; items: number; status: 'draft' | 'ready' | 'live'; seed: number }

export const DEMO_SETS: DemoSet[] = [
  'Beach day', 'Autumn leaves', 'Neon nights', 'Pastel bakery', 'Forest walk', 'Retro arcade',
  'Spring garden', 'Ocean waves', 'Desert sunset', 'Winter cabin', 'Citrus summer', 'Night sky',
].map((title, i) => ({ id: `set-${i + 1}`, title, items: 6 + ((i * 7) % 19), status: i % 5 === 0 ? 'draft' : i % 3 === 0 ? 'live' : 'ready', seed: i }));
