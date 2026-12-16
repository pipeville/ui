import { useState } from 'react';
import {
  AppBrand, AppSwitcher, ButtonLink, Card, Empty, MenuItem, MenuSeparator, MenuThemeSwitch, NavItem, PageHeader, SidebarShell, SidebarUserMenu, IApps, IGroups, IList, ILogout, IPlus, IUser, IUsers,
} from '@pipeville/ui';
import { demoApp } from '../../demoApps';

const NAV = [
  { key: 'users', label: 'Users', icon: <IUsers size={16} />, count: 7 },
  { key: 'groups', label: 'Groups', icon: <IGroups size={16} />, count: 5 },
  { key: 'apps', label: 'Apps', icon: <IApps size={16} />, count: 5 },
  { key: 'audit', label: 'Audit log', icon: <IList size={16} /> },
];

export default function Example() {
  const [page, setPage] = useState('users');
  const current = NAV.find((n) => n.key === page)!;
  return (
    <SidebarShell
      brand={<AppBrand app={demoApp('id')} href="/docs/sidebar-shell" />}
      apps={<AppSwitcher current="id" />}
      nav={
        <>
          {NAV.map((n) => (
            <NavItem key={n.key} href={`#${n.key}`} icon={n.icon} count={n.count} active={page === n.key}
              onClick={() => setPage(n.key)}>{n.label}</NavItem>
          ))}
        </>
      }
      footer={
        <SidebarUserMenu initials="ML" name="Maya Lindqvist" meta="maya@pipeville.io">
          <MenuItem href="#account" icon={<IUser size={15} />}>My account</MenuItem>
          <MenuItem icon={<ILogout size={15} />} onClick={() => {}}>Sign out</MenuItem>
          <MenuSeparator />
          <MenuThemeSwitch />
        </SidebarUserMenu>
      }
      onSearch={() => alert('Open your command palette here')}
      closeKey={page}
    >
      <PageHeader title={current.label} description="Each NavItem sets aria-current when active."
        actions={<ButtonLink size="sm" href="#"><IPlus size={14} />New</ButtonLink>} />
      <Card><Empty icon={current.icon} title={`${current.label} go here`}>The main column scrolls; the sidebar stays put.</Empty></Card>
    </SidebarShell>
  );
}
