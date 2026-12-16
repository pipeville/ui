import { useState } from 'react';
import {
  AppBrand, Avatar, Button, Card, Empty, NavItem, NavLabel, PageHeader, SidebarShell, IChart, IGlobe, ILogs, IServer,
} from '@pipeville/ui';
import { demoApp } from '../../demoApps';

const NAV = [
  { key: 'sites', label: 'Sites', icon: <IGlobe size={16} /> },
  { key: 'hosts', label: 'Hosts', icon: <IServer size={16} /> },
  { key: 'logs', label: 'Logs', icon: <ILogs size={16} /> },
  { key: 'reports', label: 'Reports', icon: <IChart size={16} /> },
];

export default function Example() {
  const [page, setPage] = useState('sites');
  return (
    <SidebarShell
      layout="top-side"
      brand={<AppBrand app={demoApp('watchtower')} href="/docs/sidebar-shell" />}
      topBar={<><Button size="sm" variant="secondary">Invite</Button><Avatar initials="ML" dark /></>}
      nav={
        <>
          <NavLabel>Monitoring</NavLabel>
          {NAV.map((n) => (
            <NavItem key={n.key} href={`#${n.key}`} icon={n.icon} active={page === n.key} onClick={() => setPage(n.key)}>{n.label}</NavItem>
          ))}
        </>
      }
      closeKey={page}
    >
      <PageHeader title={NAV.find((n) => n.key === page)!.label} description="The top bar spans the window; the sidebar sits under it." />
      <Card><Empty title="Content goes here">Under 900px the top bar gets the menu button and the sidebar becomes a drawer.</Empty></Card>
    </SidebarShell>
  );
}
