import { useState, type ReactNode } from 'react';
import {
  AppBrand, AppSwitcher, Card, Empty, MenuItem, NavGroup, NavItem, PageHeader, SidebarShell, SidebarUserMenu, IBell, IBuilding, ICalendar, IChart, IGlobe, IGroups, IInbox, IList, ILogout, ILogs, IServer, ISettings, IShield, IUsers,
} from '@pipeville/ui';
import { demoApp } from '../../demoApps';

const GROUPS: { label: string; items: [label: string, icon: ReactNode][] }[] = [
  { label: 'Work', items: [['Inbox', <IInbox key="i" size={16} />], ['Calendar', <ICalendar key="i" size={16} />], ['Clients', <IBuilding key="i" size={16} />], ['Reports', <IChart key="i" size={16} />]] },
  { label: 'People', items: [['Users', <IUsers key="i" size={16} />], ['Groups', <IGroups key="i" size={16} />], ['Roles', <IShield key="i" size={16} />], ['Invitations', <IBell key="i" size={16} />]] },
  { label: 'System', items: [['Sites', <IGlobe key="i" size={16} />], ['Hosts', <IServer key="i" size={16} />], ['Logs', <ILogs key="i" size={16} />], ['Audit log', <IList key="i" size={16} />], ['Settings', <ISettings key="i" size={16} />]] },
];

export default function Example() {
  const [page, setPage] = useState('Inbox');
  return (
    <SidebarShell
      brand={<AppBrand app={demoApp('crm')} href="/docs/sidebar-shell" />}
      apps={<AppSwitcher current="crm" />}
      onSearch={() => alert('Open your command palette here')}
      nav={GROUPS.map((g) => (
        <NavGroup key={g.label} label={g.label}>
          {g.items.map(([label, icon]) => (
            <NavItem key={label} href={`#${label}`} icon={icon} active={page === label} onClick={() => setPage(label)}>{label}</NavItem>
          ))}
        </NavGroup>
      ))}
      footer={
        <SidebarUserMenu initials="ML" name="Maya Lindqvist" meta="maya@pipeville.io">
          <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
        </SidebarUserMenu>
      }
      closeKey={page}
    >
      <PageHeader title={page} description="Scroll the menu: the search and the account stay in place." />
      <Card><Empty title="Content goes here">The page scrolls on its own.</Empty></Card>
    </SidebarShell>
  );
}
