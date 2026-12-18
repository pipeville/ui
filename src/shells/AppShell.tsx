import { useEffect, useState, type ReactNode } from 'react';
import { menuApps, type PipevilleApp } from '../apps.js';
import { AppSwitcher } from '../components/AppSwitcher.js';
import { AppBrand, appFullName, AppTile, Brand } from '../components/Brand.js';
import { buttonClass } from '../components/Button.js';
import { initials } from '../components/display.js';
import { CardHeader } from '../components/headers.js';
import { MenuItem, MenuSeparator, MenuThemeSwitch } from '../components/Menu.js';
import { IconTile } from '../components/primitives.js';
import { useToast } from '../components/Toast.js';
import { IAlert, IBan, ILock, ILogout, IUser } from '../icons.js';
import { useHotkey } from '../hooks.js';
import { useUI } from '../provider.js';
import { AuthCard, CenteredShell } from './CenteredShell.js';
import { SidebarShell, SidebarUserMenu } from './SidebarShell.js';

/**
 * The app named on UIProvider: its `brand` when set, otherwise the `app` entry of UIProvider `apps`.
 * A stand-in keeps the kit usable without either.
 */
export function useApp(): PipevilleApp & { fullName: string } {
  const { app, brand, apps } = useUI();
  const found = apps?.find((a) => a.id === app);
  const a: PipevilleApp = brand
    ? { id: app ?? found?.id ?? 'app', name: brand.name, tag: brand.tag ?? '', description: brand.description ?? '', url: found?.url ?? '/', Icon: () => null, mark: brand.mark, color: brand.color, suite: brand.suite ?? null }
    : found ?? { id: app ?? 'app', name: app ?? 'Pipeville', tag: app ?? '', description: '', url: '/', Icon: () => null };
  return { ...a, fullName: appFullName(a) };
}

/** Sets the tab title: "Users · Pipeville ID", or the app's name alone. */
export function useTitle(title?: string | null) {
  const { fullName } = useApp();
  useEffect(() => {
    document.title = title ? `${title} · ${fullName}` : fullName;
  }, [title, fullName]);
}

export interface AppShellUser {
  name?: string | null;
  /** Shown under the name in the account menu, the same in every app. */
  email?: string | null;
}

/**
 * The signed-in chrome every Pipeville app uses: SidebarShell with the app's name on top, the Apps menu above the account, the app's
 * navigation, ⌘K search, and the account menu (your account, sign out, theme). Apps pass their
 * nav items and, optionally, a palette; everything else is the same in every app.
 */
export function AppShell({ nav, user, pathname, home = '/', accountHref, menu, onSignOut, search, label, layout, topBar, children }: {
  /** NavItem / NavLabel elements. */
  nav: ReactNode;
  user: AppShellUser;
  /** Current path: closes the mobile drawer on navigation. */
  pathname: string;
  /** Where the wordmark links. */
  home?: string;
  /** "Your account" in the account menu. Default: UIProvider `accountHref`; neither hides the item. */
  accountHref?: string;
  /** Extra account-menu items, above Sign out. */
  menu?: ReactNode;
  /** Shows "Sign out" in the account menu. A rejected promise shows an error toast. */
  onSignOut?: () => unknown;
  /** ⌘K search: the sidebar button's label and the palette it opens (render a CommandPalette; call `close` to dismiss). */
  search?: { label: string; palette: (close: () => void) => ReactNode };
  /** Accessible name of the sidebar navigation. Default: the app's name. */
  label?: string;
  /** `top-side`: the app's name moves into a full-width top bar, with the sidebar below it (SidebarShell `layout`). */
  layout?: 'side' | 'top-side';
  /** Right side of the top bar in the `top-side` layout. */
  topBar?: ReactNode;
  children: ReactNode;
}) {
  const app = useApp();
  const { apps: uiApps, accountHref: uiAccount } = useUI();
  const menu_ = menuApps(uiApps ?? []);
  const account = accountHref ?? uiAccount;
  const toast = useToast();
  const [open, setOpen] = useState(false);

  useHotkey('k', () => setOpen((o) => !o), { mod: true, enabled: !!search });

  const signOut = async () => {
    try {
      await onSignOut?.();
    } catch {
      toast("Couldn't sign out. Try again.", 'err');
    }
  };

  return (
    <>
      <SidebarShell
        label={label ?? app.name}
        brand={<AppBrand app={app} href={home} />}
        apps={menu_.apps.length + menu_.external.length ? <AppSwitcher current={app.id} apps={menu_.apps} external={menu_.external} /> : undefined}
        nav={nav}
        onSearch={search ? () => setOpen(true) : undefined}
        searchLabel={search?.label}
        closeKey={pathname}
        layout={layout}
        topBar={topBar}
        footer={(
          <SidebarUserMenu initials={initials(user.name, user.email ?? undefined)} name={user.name || user.email || 'Signed in'} meta={user.email ?? undefined}>
            {account && <MenuItem href={account} icon={<IUser size={15} />}>Your account</MenuItem>}
            {menu}
            {onSignOut && <MenuItem icon={<ILogout size={15} />} onClick={signOut}>Sign out</MenuItem>}
            <MenuSeparator />
            <MenuThemeSwitch />
          </SidebarUserMenu>
        )}
      >
        {children}
      </SidebarShell>
      {open && search?.palette(() => setOpen(false))}
    </>
  );
}

/** Builds the URL that starts a sign-in at the app's server (a full page load, not a router link). */
export type SignInHref = (opts?: { returnTo?: string; another?: boolean }) => string;

const IDP_MARK = (
  <svg className="pv-idp-mark" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <rect width="24" height="24" rx="6" fill="currentColor" />
    <rect x="7" y="6" width="3" height="12" rx="1.5" fill="var(--primary-bg)" />
    <rect x="12" y="6" width="6" height="7.5" rx="3" fill="none" stroke="var(--primary-bg)" strokeWidth="2" />
  </svg>
);

/** The sign-in service from UIProvider `identity`, with the Pipeville ID defaults filled in. */
function useIdentity() {
  const { identity } = useUI();
  return { name: identity?.name ?? 'Pipeville ID', appId: identity?.appId ?? 'id', mark: identity?.mark ?? IDP_MARK };
}

function AppAuthShell({ children }: { children: ReactNode }) {
  const app = useApp();
  const { brand } = useUI();
  const idp = useIdentity();
  const mark = brand ? <Brand name={app.name} tag={app.tag || undefined} label={app.fullName} logo={<AppTile app={app} />} /> : <Brand tag={app.tag} label={app.fullName} />;
  return (
    <CenteredShell brand={mark} footer={app.id === idp.appId ? undefined : <>Signs in through {idp.name}</>}>
      <AuthCard>{children}</AuthCard>
    </CenteredShell>
  );
}

/** The sign-in service's mark (UIProvider `identity`) on a block button: starts the sign-in at the app's server (a full page load). */
export function SignInButton({ href, children, variant = 'primary' }: { href: string; children: ReactNode; variant?: 'primary' | 'secondary' }) {
  const idp = useIdentity();
  return (
    <a className={buttonClass({ variant, block: true })} href={href}>
      {idp.mark}
      {children}
    </a>
  );
}

/** Shown in place of the app while nobody is signed in (the API answered 401). */
export function AppSignIn({ signIn, returnTo, text }: { signIn: SignInHref; returnTo?: string; text?: ReactNode }) {
  const app = useApp();
  const idp = useIdentity();
  useTitle('Sign in');
  return (
    <AppAuthShell>
      <IconTile shape="square" tone="neutral"><ILock size={20} /></IconTile>
      <CardHeader title={`Sign in to ${app.fullName}`} subtitle={text ?? `${app.description}. Sign in with your ${idp.name} account.`} />
      <SignInButton href={signIn({ returnTo })}>Sign in with {idp.name}</SignInButton>
    </AppAuthShell>
  );
}

/** Sign-in failures the app's server reports as `/signed-out?error=<code>`. */
const problems = (idp: string): Record<string, { title: string; text: string }> => ({
  expired: { title: 'That sign-in took too long', text: 'The sign-in started more than ten minutes ago, or in another tab or browser. Start again.' },
  unreachable: { title: `Couldn't reach ${idp}`, text: 'The sign-in service did not answer. Try again in a moment.' },
  unavailable: { title: 'Sign-in is not set up', text: `This server has no ${idp} client configured (OIDC_* variables), so nobody can sign in yet.` },
  failed: { title: "Couldn't sign you in", text: `${idp} answered, but the sign-in could not be completed. Try again.` },
});

/** `/signed-out`: after signing out, or when the sign-in came back with `?error=<code>` (and maybe `&detail=`). */
export function AppSignedOut({ signIn, error, detail }: { signIn: SignInHref; error?: string | null; detail?: string | null }) {
  const app = useApp();
  const idp = useIdentity();
  useTitle(error ? 'Sign-in problem' : 'Signed out');

  if (error === 'access_denied') {
    return (
      <AppAuthShell>
        <IconTile shape="square" tone="bad"><IBan size={20} /></IconTile>
        <CardHeader
          title={`You don't have access to ${app.fullName}`}
          subtitle={`You're signed in to ${idp.name}, but none of your groups may use this app. Ask a ${idp.name} admin to add you to one that can, then sign in again.`}
        />
        <SignInButton href={signIn({ another: true })} variant="secondary">Sign in with another account</SignInButton>
        <p className="pv-mono pv-auth-ref">{error}</p>
      </AppAuthShell>
    );
  }
  if (error) {
    const p = problems(idp.name)[error] ?? { title: "Couldn't sign you in", text: `${idp.name} sent the sign-in back with an error.` };
    return (
      <AppAuthShell>
        <IconTile shape="square" tone="warn"><IAlert size={20} /></IconTile>
        <CardHeader title={p.title} subtitle={p.text} />
        {detail && <div className="pv-panel pv-mono pv-small">{detail}</div>}
        {error !== 'unavailable' && <SignInButton href={signIn()}>Sign in with {idp.name}</SignInButton>}
        <p className="pv-mono pv-auth-ref">{error}</p>
      </AppAuthShell>
    );
  }
  return (
    <AppAuthShell>
      <CardHeader title="You're signed out" subtitle={`You've left ${app.fullName} and ${idp.name} in this browser.`} />
      <SignInButton href={signIn()}>Sign in with {idp.name}</SignInButton>
    </AppAuthShell>
  );
}

/** A path the app does not know. */
export function AppNotFound({ home = '/' }: { home?: string }) {
  useTitle('Not found');
  return (
    <AppAuthShell>
      <CardHeader title="Nothing here" subtitle="This page does not exist, or it has moved." />
      <a className={buttonClass({ variant: 'secondary', block: true })} href={home}>Go to the start page</a>
    </AppAuthShell>
  );
}
