// Mock data for the demo views. Everything is made up; times are relative to "now" so the views stay fresh.
const min = 60_000, hour = 60 * min, day = 24 * hour;
export const ago = (ms: number) => new Date(Date.now() - ms);
export const ahead = (ms: number) => new Date(Date.now() + ms);

export interface User {
  id: string; name: string; email: string; isAdmin: boolean; disabled: boolean; locked?: boolean; hasPassword: boolean;
  totp: boolean; emailCodes: boolean; lastLoginAt: Date | null; createdAt: Date; groups: string[];
}
export interface Group { id: string; name: string; description: string | null; apps: string[] }
export interface App { clientId: string; name: string; uri: string; type: 'web' | 'spa' | 'native'; enabled: boolean; createdAt: Date }

export const APPS: App[] = [
  { clientId: 'pipeville-dash', name: 'Dashboard', uri: 'https://dash.pipeville.io', type: 'web', enabled: true, createdAt: ago(41 * day) },
  { clientId: 'grafana', name: 'Grafana', uri: 'https://grafana.pipeville.io', type: 'web', enabled: true, createdAt: ago(38 * day) },
  { clientId: 'pipeville-cms', name: 'Pipeville CMS', uri: 'https://cms.pipeville.io', type: 'spa', enabled: true, createdAt: ago(12 * day) },
  { clientId: 'analytics', name: 'Analytics', uri: 'https://stats.pipeville.io', type: 'web', enabled: true, createdAt: ago(6 * day) },
  { clientId: 'legacy-wiki', name: 'Legacy wiki', uri: 'https://wiki.pipeville.io', type: 'web', enabled: false, createdAt: ago(90 * day) },
];

export const GROUPS: Group[] = [
  { id: 'g1a2b3c4', name: 'admins', description: 'Everything, everywhere', apps: ['pipeville-dash', 'grafana', 'pipeville-cms', 'analytics'] },
  { id: 'g5d6e7f8', name: 'ops', description: 'Infrastructure on-call', apps: ['pipeville-dash', 'grafana'] },
  { id: 'g9h0i1j2', name: 'editors', description: 'Content team', apps: ['pipeville-cms'] },
  { id: 'gk3l4m5n', name: 'marketing', description: null, apps: ['analytics', 'pipeville-cms'] },
  { id: 'go6p7q8r', name: 'contractor-ana', description: 'Temporary access', apps: ['grafana'] },
];

export const USERS: User[] = [
  { id: 'u-7f3c9a1e-0001', name: 'Maya Lindqvist', email: 'maya@pipeville.io', isAdmin: true, disabled: false, hasPassword: true, totp: true, emailCodes: true, lastLoginAt: ago(4 * min), createdAt: ago(41 * day), groups: ['g1a2b3c4', 'g5d6e7f8'] },
  { id: 'u-2b8d4e6f-0002', name: 'Tomasz Wrona', email: 'tomasz@pipeville.io', isAdmin: false, disabled: false, hasPassword: true, totp: true, emailCodes: false, lastLoginAt: ago(2 * hour), createdAt: ago(39 * day), groups: ['g5d6e7f8'] },
  { id: 'u-9a1c3e5b-0003', name: 'Priya Raman', email: 'priya@pipeville.io', isAdmin: false, disabled: false, hasPassword: true, totp: false, emailCodes: false, lastLoginAt: ago(day + 3 * hour), createdAt: ago(30 * day), groups: ['g9h0i1j2', 'gk3l4m5n'] },
  { id: 'u-4d6f8a0c-0004', name: 'Jonas Becker', email: 'jonas@pipeville.io', isAdmin: false, disabled: false, locked: true, hasPassword: true, totp: false, emailCodes: true, lastLoginAt: ago(3 * day), createdAt: ago(28 * day), groups: ['g9h0i1j2'] },
  { id: 'u-1e3a5c7d-0005', name: 'Ana Sousa', email: 'ana@contractor.dev', isAdmin: false, disabled: false, hasPassword: false, totp: false, emailCodes: false, lastLoginAt: null, createdAt: ago(2 * day), groups: ['go6p7q8r'] },
  { id: 'u-8c0e2a4f-0006', name: 'Leo Martin', email: 'leo@pipeville.io', isAdmin: false, disabled: true, hasPassword: true, totp: true, emailCodes: false, lastLoginAt: ago(24 * day), createdAt: ago(40 * day), groups: [] },
  { id: 'u-5b7d9f1a-0007', name: 'Hana Kobayashi', email: 'hana@pipeville.io', isAdmin: false, disabled: false, hasPassword: true, totp: true, emailCodes: true, lastLoginAt: ago(26 * min), createdAt: ago(18 * day), groups: ['gk3l4m5n'] },
];

export const INVITES = [
  { id: 'inv1', email: 'sam@pipeville.io', name: 'Sam Okafor', groups: ['g9h0i1j2'], expiresAt: ahead(5 * day) },
];

export const SESSIONS = [
  { id: 's1', agent: 'Firefox on macOS', ip: '83.24.117.9', lastSeenAt: ago(0), createdAt: ago(6 * day), current: true, mfa: true },
  { id: 's2', agent: 'Safari on iPhone', ip: '83.24.117.9', lastSeenAt: ago(3 * hour), createdAt: ago(12 * day), current: false, mfa: true },
  { id: 's3', agent: 'Chrome on Windows', ip: '10.0.4.21', lastSeenAt: ago(2 * day), createdAt: ago(20 * day), current: false, mfa: false },
];

export const AUDIT = [
  { at: ago(4 * min), actor: 'maya@pipeville.io', action: 'auth.login.success', detail: 'Firefox on macOS · amr=pwd,otp', ip: '83.24.117.9' },
  { at: ago(9 * min), actor: 'maya@pipeville.io', action: 'group.member.add', detail: 'group ops · user tomasz', ip: '83.24.117.9' },
  { at: ago(26 * min), actor: 'hana@pipeville.io', action: 'oidc.token.issued', detail: 'client analytics · scope=openid profile email', ip: '91.212.4.77' },
  { at: ago(48 * min), actor: 'jonas@pipeville.io', action: 'auth.login.failure', detail: 'reason=invalid_password · attempt=5', ip: '178.43.9.201' },
  { at: ago(49 * min), actor: null, action: 'user.locked', detail: 'user jonas · until 15 min', ip: null },
  { at: ago(2 * hour), actor: 'tomasz@pipeville.io', action: '2fa.totp.verify', detail: 'Safari on iPhone', ip: '83.24.117.9' },
  { at: ago(5 * hour), actor: 'maya@pipeville.io', action: 'client.update', detail: 'client pipeville-cms · redirect_uris', ip: '83.24.117.9' },
  { at: ago(day), actor: 'maya@pipeville.io', action: 'invite.create', detail: 'email sam@pipeville.io · groups=editors', ip: '83.24.117.9' },
  { at: ago(day + 2 * hour), actor: 'priya@pipeville.io', action: 'password.change', detail: 'sessions_revoked=2', ip: '5.173.20.14' },
  { at: ago(2 * day), actor: 'maya@pipeville.io', action: 'access.grant', detail: 'group marketing · client analytics', ip: '83.24.117.9' },
  { at: ago(3 * day), actor: null, action: 'keys.rotate', detail: 'kid=2026-12-a', ip: null },
];

export const userById = (id: string) => USERS.find((u) => u.id === id)!;
export const groupById = (id: string) => GROUPS.find((g) => g.id === id)!;
export const appById = (id: string) => APPS.find((a) => a.clientId === id)!;
export const membersOf = (gid: string) => USERS.filter((u) => u.groups.includes(gid));
export const appsOfUser = (u: User) => [...new Set(u.groups.flatMap((g) => groupById(g).apps))].map(appById);
export const ME = USERS[0];
