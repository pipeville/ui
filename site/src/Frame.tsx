import { useEffect } from 'react';
import { UIProvider, type LinkComponent } from '@pipeville/ui';
import { demoAccountHref, demoApps } from './demoApps';
import { getExample } from './examples/registry';
import { getView, viewForHref } from './views/registry';
import { themeFor, useKitTheme } from './kitTheme';

// Keep iframes in step with the theme picked in the parent page (same-origin storage events).
function useThemeSync() {
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key !== 'pv-theme') return;
      if (e.newValue === 'light' || e.newValue === 'dark') document.documentElement.setAttribute('data-theme', e.newValue);
      else document.documentElement.removeAttribute('data-theme');
    };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
}

/** Links inside a view jump to the matching view when there is one, otherwise do nothing. */
const FrameLink: LinkComponent = ({ href, onClick, ...rest }) => {
  const view = viewForHref(href);
  if (/^https?:/.test(href)) return <a href={href} target="_blank" rel="noreferrer" onClick={onClick} {...rest} />;
  return (
    <a href={view ? `#/frame/view/${view}` : '#'} onClick={(e) => { onClick?.(e); if (!view) e.preventDefault(); }} {...rest} />
  );
};

export function Frame({ path }: { path: string }) {
  useThemeSync();
  const [kit] = useKitTheme();
  // Thumbnails (scaled previews) look cleaner without their own scrollbars.
  useEffect(() => {
    if (window.frameElement?.closest('.sb-thumb')) document.documentElement.style.scrollbarWidth = 'none';
  }, []);
  const [, , kind, ...rest] = path.split('/');
  const id = rest.join('/');
  let body: React.ReactNode = <p style={{ padding: 24 }}>Nothing at <span className="pv-mono">{path}</span></p>;
  if (kind === 'example') {
    const ex = getExample(id);
    if (ex) body = <ex.Component />;
  } else if (kind === 'view') {
    const v = getView(id);
    if (v) body = <v.Component />;
  }
  return <UIProvider link={FrameLink} apps={demoApps} accountHref={demoAccountHref} theme={themeFor(kit)}>{body}</UIProvider>;
}
