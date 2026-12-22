// Applies the stored theme before first paint (same key as @pipeville/ui's applyColorScheme).
// A file, not an inline script, so the Content-Security-Policy can stay at script-src 'self'.
/* global document */
try {
  var t = localStorage.getItem('pv-theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch {
  // Storage may be blocked; the default theme applies.
}
