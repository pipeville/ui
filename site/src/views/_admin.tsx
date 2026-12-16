import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  AppBrand, AppSwitcher, NavItem, NavLabel, PageHeader, Pill, SidebarShell, SidebarUser, ThemeToggle, initials, useSearch, type SegmentOption, IApps, IGroups, IList, ILogout, ISend, IUser, IUsers,
} from '@pipeville/ui';
import { demoApp } from '../demoApps';
import { APPS, GROUPS, INVITES, ME, USERS, groupById, type User } from './_data';

const NAV = [
  { href: '/admin/users', label: 'Users', icon: <IUsers size={16} />, n: USERS.length },
  { href: '/admin/groups', label: 'Groups', icon: <IGroups size={16} />, n: GROUPS.length },
  { href: '/admin/apps', label: 'Apps', icon: <IApps size={16} />, n: APPS.length },
  { href: '/admin/invites', label: 'Invites', icon: <ISend size={16} />, n: INVITES.length },
  { href: '/admin/audit', label: 'Audit log', icon: <IList size={16} /> },
];

/** The Admin app (users, groups, apps and invites in Pipeville ID, and the audit log): sidebar navigation with counts, the signed-in admin at the bottom. */
export function AdminShell({ active, children }: { active: string; children: ReactNode }) {
  return (
    <SidebarShell
      label="Admin"
      brand={<AppBrand app={demoApp('admin')} href="/admin/users" />}
      apps={<AppSwitcher current="admin" />}
      nav={
        <>
          {NAV.map((i) => <NavItem key={i.href} href={i.href} icon={i.icon} count={i.n} active={active === i.href}>{i.label}</NavItem>)}
          <NavLabel>You</NavLabel>
          <NavItem href="/account" icon={<IUser size={16} />}>My account</NavItem>
          <NavItem icon={<ILogout size={16} />} onClick={() => {}}>Sign out</NavItem>
        </>
      }
      footer={<SidebarUser initials={initials(ME.name)} name={ME.name} meta="admin · v0.1.0" actions={<ThemeToggle compact />} />}
      onSearch={() => {}}
    >
      {children}
    </SidebarShell>
  );
}

export const PageHead = (props: ComponentProps<typeof PageHeader>) => <PageHeader {...props} />;

export function tfaLabel(u: User) {
  if (u.totp) return 'Authenticator';
  if (u.emailCodes) return 'Email code';
  return 'Off';
}

export function UserStatus({ u, showAdmin = true }: { u: User; showAdmin?: boolean }) {
  if (u.disabled) return <Pill tone="off">Disabled</Pill>;
  if (u.locked) return <Pill tone="bad">Locked</Pill>;
  if (!u.hasPassword) return <Pill tone="warn">Reset pending</Pill>;
  if (u.isAdmin && showAdmin) return <Pill tone="admin">Admin</Pill>;
  return <Pill tone="ok">Active</Pill>;
}

const has2fa = (u: User) => u.totp || u.emailCodes;
export type UserTab = 'all' | 'nofa' | 'disabled' | 'invited';
const TAB_FILTER: Record<UserTab, (u: User) => boolean> = {
  all: () => true,
  nofa: (u) => !has2fa(u) && !u.disabled,
  disabled: (u) => u.disabled,
  invited: () => false,
};

/**
 * The Users list's state: the filter tab (with counts), the text filter, and which users and
 * invites to show. In Pipeville ID the lists come from GET /api/admin/users and /invites.
 */
export function useUserList() {
  const [tab, setTab] = useState<UserTab>('all');
  const search = useSearch(USERS, (u) => [u.name, u.email, ...u.groups.map((g) => groupById(g).name)]);
  const users = tab === 'invited' ? [] : search.results.filter(TAB_FILTER[tab]);
  const invites = tab === 'invited' || (tab === 'all' && !search.active) ? INVITES : [];
  const count = (t: UserTab) => (t === 'invited' ? INVITES.length : USERS.filter(TAB_FILTER[t]).length);
  const tabs: SegmentOption<UserTab>[] = [
    { value: 'all', label: 'All', count: count('all') },
    { value: 'nofa', label: '2FA off', count: count('nofa'), countColor: count('nofa') ? 'var(--warn)' : undefined },
    { value: 'disabled', label: 'Disabled', count: count('disabled') },
    { value: 'invited', label: 'Invited', count: count('invited') },
  ];
  return { tab, setTab, tabs, query: search.query, setQuery: search.setQuery, searching: search.active, users, invites, showEmpty: tab !== 'invited' && !users.length };
}
