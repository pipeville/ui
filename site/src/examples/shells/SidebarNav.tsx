import { useState, type ReactNode } from 'react';
import {
  AppBrand, Card, Empty, NavGroup, NavItem, PageHeader, SidebarShell, ThemeScope, defineTheme, IBell, IBuilding, IChart, ICalendar, IInbox, IList, ISettings, IUsers,
} from '@pipeville/ui';
import { demoApp } from '../../demoApps';

// The nav tokens a theme can set: an active bar, count badges, the disabled look.
const theme = defineTheme({
  components: {
    nav: {
      'active-bar-width': '3px', 'active-bar-color': 'var(--accent)', 'active-bar-x': '-14px', 'active-bar-inset-y': '6px',
      'active-bg': 'transparent', 'active-ring': 'transparent',
      'count-bg': 'var(--surface-3)', 'count-pad': '1px 7px', 'active-count-bg': 'var(--accent)', 'active-count-fg': '#fff',
    },
  },
});

const ITEMS = [
  { key: 'inbox', label: 'Inbox', icon: <IInbox size={16} />, count: 4 },
  { key: 'clients', label: 'Clients', icon: <IBuilding size={16} />, count: 23 },
  { key: 'people', label: 'People', icon: <IUsers size={16} /> },
];

export default function Example() {
  const [page, setPage] = useState('inbox');
  const item = (key: string, label: string, icon: ReactNode, count?: number) => (
    <NavItem key={key} href={`#${key}`} icon={icon} count={count} active={page === key} onClick={() => setPage(key)}>{label}</NavItem>
  );
  return (
    <ThemeScope theme={theme}>
      <SidebarShell
        brand={<AppBrand app={demoApp('crm')} href="/docs/sidebar-shell" />}
        nav={
          <>
            {ITEMS.map((n) => item(n.key, n.label, n.icon, n.count))}
            <NavGroup label="Reports" collapsible storageKey="docs-example-reports">
              {item('pipeline', 'Pipeline', <IChart size={16} />)}
              {item('calendar', 'Calendar', <ICalendar size={16} />)}
              <NavItem href="#forecast" icon={<IList size={16} />} disabled>Forecast (soon)</NavItem>
            </NavGroup>
            <NavGroup label="Settings" collapsible defaultOpen={false} storageKey="docs-example-settings">
              {item('alerts', 'Alerts', <IBell size={16} />)}
              {item('general', 'General', <ISettings size={16} />)}
            </NavGroup>
          </>
        }
        closeKey={page}
      >
        <PageHeader title={page[0].toUpperCase() + page.slice(1)} description="Fold a group: it stays folded after a reload." />
        <Card><Empty title="Content goes here">An active bar, count badges and a disabled entry, all from nav tokens.</Empty></Card>
      </SidebarShell>
    </ThemeScope>
  );
}
