import type { ComponentType } from 'react';

export interface ViewInfo {
  slug: string; file: string; title: string; shell: 'CenteredShell' | 'TopBarShell' | 'SidebarShell';
  description: string; /** Where it lives in Pipeville ID. */ origin: string; /** Shared files the view uses. */ uses: string[];
}

// Full-page views rebuilt from Pipeville ID (github: pipeville-id/web/src/pages) with mock data.
export const VIEWS: ViewInfo[] = [
  { slug: 'sign-in', file: 'SignIn', title: 'Sign in', shell: 'CenteredShell', origin: 'pages/auth/Login.tsx', uses: ['_auth.tsx'],
    description: 'Email and password in an AuthShell card. Submit any password but "porcelain" to see the error alert.' },
  { slug: 'app-sign-in', file: 'AppSignIn', title: 'Sign in to an app', shell: 'CenteredShell', origin: 'pages/auth/Interaction.tsx', uses: ['_auth.tsx', '_data.ts'],
    description: 'The OIDC sign-in an app redirects to: app banner, "continue as" for a known session, and the form.' },
  { slug: 'two-factor', file: 'TwoFactor', title: 'Two-step verification', shell: 'CenteredShell', origin: 'components/TwoFactorChallenge.tsx', uses: ['_auth.tsx'],
    description: 'Six-digit code entry with method switching. 123456 is the only code that works.' },
  { slug: 'consent', file: 'Consent', title: 'Consent', shell: 'CenteredShell', origin: 'pages/auth/Interaction.tsx', uses: ['_auth.tsx'],
    description: 'What an app asks to see, as a checked list of scopes, with Allow and Cancel.' },
  { slug: 'access-denied', file: 'AccessDenied', title: 'Access denied', shell: 'CenteredShell', origin: 'pages/auth/Interaction.tsx', uses: ['_auth.tsx'],
    description: 'Signed in, but no group grants the app. A problem card with context and two ways out.' },
  { slug: 'recovery-codes', file: 'RecoveryCodes', title: 'Recovery codes', shell: 'CenteredShell', origin: 'pages/account/common.tsx', uses: ['_lib.ts'],
    description: 'One-time display of recovery codes, with copy, download and print, gated by a checkbox.' },
  { slug: 'account', file: 'Account', title: 'Account', shell: 'TopBarShell', origin: 'pages/account/Account.tsx', uses: ['_account.tsx', '_data.ts', '_lib.ts'],
    description: 'Profile, password, two-step verification and sessions in large section cards. Try the switch and Regenerate (password: porcelain).' },
  { slug: 'users', file: 'Users', title: 'Users', shell: 'SidebarShell', origin: 'pages/admin/Users.tsx', uses: ['_admin.tsx', '_data.ts', '_lib.ts'],
    description: 'The admin user list: segmented filter, search, grid table with chips and pills, pending invites inline.' },
  { slug: 'user-detail', file: 'UserDetail', title: 'User detail', shell: 'SidebarShell', origin: 'pages/admin/UserDetail.tsx', uses: ['_admin.tsx', '_data.ts', '_lib.ts'],
    description: 'Two-column detail view: groups and sessions, then 2FA, key-value details and a danger zone. Most buttons open dialogs.' },
  { slug: 'groups', file: 'Groups', title: 'Groups', shell: 'SidebarShell', origin: 'pages/admin/Groups.tsx', uses: ['_admin.tsx', '_data.ts', '_lib.ts'],
    description: 'Master-detail: the group list and the selected group’s members and allowed apps.' },
  { slug: 'apps', file: 'Apps', title: 'Apps', shell: 'SidebarShell', origin: 'pages/admin/Apps.tsx', uses: ['_admin.tsx', '_auth.tsx', '_data.ts', '_lib.ts'],
    description: 'Registered OIDC clients as a card grid with status dots and allowed groups.' },
  { slug: 'audit', file: 'Audit', title: 'Audit log', shell: 'SidebarShell', origin: 'pages/admin/Audit.tsx', uses: ['_admin.tsx', '_data.ts', '_lib.ts'],
    description: 'A wide event table with a filter. Under 640px the rows stack into entries.' },
];

const modules = import.meta.glob<{ default: ComponentType }>('./[A-Z]*.tsx', { eager: true });
const sources = import.meta.glob<string>(['./*.tsx', './*.ts', './*.css'], { eager: true, query: '?raw', import: 'default' });

export const getView = (slug: string) => {
  const v = VIEWS.find((x) => x.slug === slug);
  const mod = v && modules[`./${v.file}.tsx`];
  return v && mod ? { ...v, Component: mod.default } : null;
};

export const viewSource = (file: string) => sources[`./${file}`] ?? '';

/** Maps a Pipeville ID route to the demo view that shows it (used by links inside view frames). */
export function viewForHref(href: string): string | null {
  if (href === '/account') return 'account';
  if (href === '/login') return 'sign-in';
  if (href === '/admin/users' || href === '/admin/invites') return 'users';
  if (href.startsWith('/admin/users/')) return 'user-detail';
  if (href.startsWith('/admin/groups')) return 'groups';
  if (href.startsWith('/admin/apps')) return 'apps';
  if (href.startsWith('/admin/audit')) return 'audit';
  return null;
}
