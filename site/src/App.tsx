import { useEffect } from 'react';
import { UIProvider } from '@pipeville/ui';
import { demoAccountHref, demoApps } from './demoApps';
import { SiteLink, usePath } from './router';
import { Landing } from './Landing';
import { DocsApp } from './docs/DocsApp';
import { Frame } from './Frame';
import { themeFor, useKitTheme } from './kitTheme';

export function App() {
  const path = usePath();
  const [kit] = useKitTheme();
  useEffect(() => { if (!path.startsWith('/frame/')) window.scrollTo(0, 0); }, [path]);

  // Frames render a single example or view full page (inside an <iframe> on the docs pages).
  if (path.startsWith('/frame/')) return <Frame path={path} />;

  return (
    <UIProvider link={SiteLink} apps={demoApps} accountHref={demoAccountHref} theme={themeFor(kit)}>
      {path === '/' ? <Landing /> : <DocsApp path={path} />}
    </UIProvider>
  );
}
