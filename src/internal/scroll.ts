import { useEffect, useState } from 'react';

/**
 * A tab stop for a box while its content overflows it, so keyboard users can scroll it (WCAG 2.1.1). Returns
 * [the box's ref callback, its tabIndex]: 0 while it scrolls, undefined when everything fits.
 */
export function useScrollTabStop() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    if (!el || typeof ResizeObserver === 'undefined') return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    check();
    return () => ro.disconnect();
  }, [el]);
  return [setEl, scrolls ? 0 : undefined] as const;
}
