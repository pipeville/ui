import { useEffect, useMemo, useState } from 'react';
import {
  Brand, CommandPalette, Empty, Menu, MenuItem, MenuSeparator, MenuThemeSwitch, NavItem, NavLabel, SidebarShell,
  SegmentedControl, IApps, IBook, IChevronUpDown, IExternal, type PaletteItem, type ThemeName,
} from '@pipeville/ui';
import { Link } from '../router';
import { VIEWS } from '../views/registry';
import { GROUP_ORDER, PAGES } from './pages';
import { DocPageView } from './DocPage';
import { ViewPage, ViewsIndex } from './ViewPages';

import { VERSION } from '../version';
import { useKitTheme } from '../kitTheme';

export { VERSION };

export function DocsApp({ path }: { path: string }) {
  const [palette, setPalette] = useState(false);
  const [kit, setKit] = useKitTheme();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const [, section, slug] = path.split('/');
  let body: React.ReactNode;
  let title = 'Pipeville UI';
  if (section === 'docs') {
    const page = PAGES.find((p) => p.slug === (slug || 'getting-started'));
    body = page ? <DocPageView page={page} /> : <NotFound path={path} />;
    if (page) title = `${page.title} · Pipeville UI`;
  } else if (section === 'views' && !slug) {
    body = <ViewsIndex />;
    title = 'Views · Pipeville UI';
  } else if (section === 'views') {
    const v = VIEWS.find((x) => x.slug === slug);
    body = v ? <ViewPage key={v.slug} view={v} /> : <NotFound path={path} />;
    if (v) title = `${v.title} view · Pipeville UI`;
  } else {
    body = <NotFound path={path} />;
  }
  useEffect(() => { document.title = title; }, [title]);

  const groups = GROUP_ORDER.map((g) => ({ g, pages: PAGES.filter((p) => p.group === g) }));
  return (
    <>
      <SidebarShell
        wide
        label="Documentation"
        brand={<Brand tag="ui" small href="/" caret={false} />}
        onSearch={() => setPalette(true)}
        closeKey={path}
        nav={
          <div className="sb-nav">
            <div className="sb-kit-theme">
              <SegmentedControl<ThemeName> label="Kit theme" size="sm" value={kit} onChange={setKit}
                options={[{ value: 'porcelain', label: 'Porcelain' }, { value: 'dusk', label: 'Dusk' }]} />
            </div>
            {groups.map(({ g, pages }) => (
              <div key={g} className="sb-nav-group">
                <NavLabel>{g}</NavLabel>
                {pages.map((p) => <NavItem key={p.slug} href={`/docs/${p.slug}`} active={path === `/docs/${p.slug}` || (p.slug === 'getting-started' && path === '/docs')}>{p.title}</NavItem>)}
              </div>
            ))}
            <div className="sb-nav-group">
              <NavLabel>Full views</NavLabel>
              <NavItem href="/views" icon={<IApps size={15} />} active={path === '/views'}>All views</NavItem>
              {VIEWS.map((v) => <NavItem key={v.slug} href={`/views/${v.slug}`} active={path === `/views/${v.slug}`}>{v.title}</NavItem>)}
            </div>
          </div>
        }
        footer={
          <Menu className="pv-side-user" placement="top-stretch" label="Site menu" trigger={(open) => (
            <button type="button" className="pv-side-user-btn" aria-haspopup="menu" aria-expanded={open}>
              <span className="pv-sr-only">Site menu: </span>
              <span className="pv-who"><span>@pipeville/ui</span><span className="pv-side-user-meta pv-mono">v{VERSION} · MIT</span></span>
              <IChevronUpDown size={14} />
            </button>
          )}>
            <MenuItem href={`${location.origin}/`} icon={<IBook size={15} />}>Pipeville docs</MenuItem>
            <MenuItem href="https://github.com/pipeville/ui" icon={<IExternal size={15} />}>GitHub</MenuItem>
            <MenuSeparator />
            <MenuThemeSwitch />
          </Menu>
        }
      >
        <div className="sb-main">{body}</div>
      </SidebarShell>
      {palette && <Palette onClose={() => setPalette(false)} />}
    </>
  );
}

function NotFound({ path }: { path: string }) {
  return (
    <div className="pv-card">
      <Empty title="Page not found" action={<Link className="pv-btn pv-sm" href="/docs/getting-started">Getting started</Link>}>
        <span className="pv-mono">{path}</span>
      </Empty>
    </div>
  );
}

/** ⌘K jump to any docs page or view. */
function Palette({ onClose }: { onClose: () => void }) {
  const items: PaletteItem[] = useMemo(() => [
    ...PAGES.map((p) => ({ href: `/docs/${p.slug}`, label: p.title, kind: p.group })),
    ...VIEWS.map((v) => ({ href: `/views/${v.slug}`, label: v.title, kind: `View · ${v.shell}` })),
  ], []);
  return <CommandPalette items={items} onClose={onClose} label="Search the docs" placeholder="Jump to a component or view…" initialLimit={14} limit={14} />;
}
