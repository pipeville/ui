import type { RefObject } from 'react';
import { useMessages } from '../ui-context.js';

/**
 * "Skip to content", first in a shell with a nav: hidden until it has focus. It moves focus itself rather than
 * following #main, so an app with a hash router keeps its route. `main` needs `tabIndex={-1}`.
 */
export function SkipLink({ main }: { main: RefObject<HTMLElement | null> }) {
  const m = useMessages();
  return <a className="pv-skip-link" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>{m.skipToContent}</a>;
}
