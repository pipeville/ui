// Small formatting helpers from Pipeville ID (web/src/lib/format.ts), trimmed for the demo views.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

export const fmtDate = (d: Date) => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
export const fmtTime = (d: Date, seconds = false) => `${pad(d.getHours())}:${pad(d.getMinutes())}${seconds ? ':' + pad(d.getSeconds()) : ''}`;

/** "2 min ago", "1 h ago", "Yesterday", "3 days ago", "2 Dec" */
export function fmtAgo(d: Date | null, empty = '—') {
  if (!d) return empty;
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)} h ago`;
  const days = Math.floor(s / 86_400);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return `${d.getDate()} ${MON[d.getMonth()]}`;
}

/** "in 5 days", "in 3 h" */
export function fmtUntil(d: Date) {
  const s = Math.round((d.getTime() - Date.now()) / 1000);
  if (s <= 0) return 'expired';
  if (s < 86_400) return `in ${Math.round(s / 3600)} h`;
  const days = Math.round(s / 86_400);
  return `in ${days} day${days === 1 ? '' : 's'}`;
}

export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export function hostOf(uri: string | null | undefined) {
  if (!uri) return null;
  try { return new URL(uri).host; } catch { return null; }
}
