import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  AppLauncher, AppNotFound, AppShell, AppSignedOut, AppSignIn, AppSwitcher, Brand, CommandPalette, IBuilding, IShield, NavItem, ThemeToggle, UIProvider,
  appFullName, shortAppName, type PipevilleApp,
} from '../src/index.js';

const suite: PipevilleApp[] = [
  { id: 'crm', name: 'CRM', tag: 'crm', description: 'Clients and deals', url: 'https://crm.example/', Icon: IBuilding, color: '#B4235A' },
  { id: 'id', name: 'Pipeville ID', tag: 'id', description: 'Sign-in', url: 'https://id.example/', Icon: IShield },
  { id: 'deploy', name: 'Deploy', tag: 'deploy', description: 'Hosting', url: 'https://deploy.example/', Icon: IShield, external: true },
];

const signIn = vi.fn((o?: { returnTo?: string; another?: boolean }) => `/auth/login?${new URLSearchParams(Object.entries(o ?? {}).map(([k, v]) => [k, String(v)]))}`);

function shell(props: Partial<Parameters<typeof AppShell>[0]> = {}) {
  return (
    <UIProvider app="crm" apps={suite} accountHref="https://id.example/account">
      <AppShell nav={<NavItem href="/clients">Clients</NavItem>} user={{ name: 'Maya Nowak', email: 'maya@example.com' }} pathname="/" {...props}>
        <p>Content</p>
      </AppShell>
    </UIProvider>
  );
}

async function openAccountMenu() {
  // jsdom: Base UI menus open from the keyboard (see components.test.tsx).
  // Its name starts with "Account menu", then the visible name and email.
  screen.getByRole('button', { name: /^Account menu/ }).focus();
  await userEvent.keyboard('{Enter}');
  return screen.findByRole('menu');
}

describe('AppShell', () => {
  it('opens the palette with ⌘K or the search button and closes it', async () => {
    render(shell({ search: { label: 'Search CRM', palette: (close) => <CommandPalette onClose={close} items={[{ label: 'Clients', onSelect: vi.fn() }]} /> } }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(document, { key: 'k', metaKey: true });
    expect(await screen.findByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'K', ctrlKey: true });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getAllByRole('button', { name: 'Search CRM' })[0]);
    expect(await screen.findByRole('dialog')).toBeTruthy();
  });

  it('lists the account link, extra items, sign out and the theme switch', async () => {
    const onSignOut = vi.fn();
    render(shell({ onSignOut, menu: <a href="/billing">Billing</a> }));
    const menu = await openAccountMenu();
    expect(within(menu).getByRole('menuitem', { name: 'Your account' }).getAttribute('href')).toBe('https://id.example/account');
    expect(within(menu).getByText('Billing')).toBeTruthy();
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Sign out' }));
    await waitFor(() => expect(onSignOut).toHaveBeenCalledOnce());
  });

  it('toasts when signing out fails', async () => {
    render(shell({ onSignOut: () => Promise.reject(new Error('offline')) }));
    const menu = await openAccountMenu();
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Sign out' }));
    expect((await screen.findAllByText("Couldn't sign out. Try again.")).length).toBeGreaterThan(0);
  });

  it('names the nav after the app, falls back to the email, and drops the account item when told', async () => {
    render(
      <UIProvider app="crm" apps={suite}>
        <AppShell nav={null} user={{ email: 'ola@example.com' }} pathname="/">x</AppShell>
      </UIProvider>,
    );
    expect(screen.getAllByRole('navigation', { name: 'CRM' }).length).toBeGreaterThan(0);
    expect(screen.getAllByText('ola@example.com').length).toBeGreaterThan(0);
    const menu = await openAccountMenu();
    expect(within(menu).queryByRole('menuitem', { name: 'Your account' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'Sign out' })).toBeNull();
  });
});

describe('AppSwitcher and AppLauncher', () => {
  it('marks the current app and opens outside tools in a new tab', async () => {
    render(<UIProvider apps={suite}><AppSwitcher current="crm" /></UIProvider>);
    screen.getByRole('button', { name: 'Apps' }).focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'CRM' }).getAttribute('aria-current')).toBe('page');
    expect(within(menu).getByRole('menuitem', { name: 'ID' }).hasAttribute('aria-current')).toBe(false);
    expect(within(menu).getByRole('menuitem', { name: 'Deploy' }).getAttribute('target')).toBe('_blank');
  });

  it('AppLauncher lays out the apps, outside tools last', () => {
    render(<UIProvider apps={suite}><AppLauncher label="Your apps" /></UIProvider>);
    const list = screen.getByRole('list', { name: 'Your apps' });
    const links = within(list).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(['CRM', 'ID', 'Deploy']);
    expect(links[2].getAttribute('target')).toBe('_blank');
    expect(links[2].getAttribute('title')).toBe('Hosting (opens in a new tab)');
  });

  it('names apps with and without their suite', () => {
    expect(appFullName({ name: 'CRM' })).toBe('Pipeville CRM');
    expect(appFullName({ name: 'Pipeville ID' })).toBe('Pipeville ID');
    expect(appFullName({ name: 'Summit', suite: null })).toBe('Summit');
    expect(appFullName({ name: 'Northwind', suite: 'Northwind' })).toBe('Northwind');
    expect(shortAppName('Pipeville ID')).toBe('ID');
  });
});

describe('sign-in screens', () => {
  it('AppSignIn links to the sign-in with the return path', () => {
    render(<UIProvider app="crm" apps={suite}><AppSignIn signIn={signIn} returnTo="/deals" /></UIProvider>);
    expect(screen.getByRole('heading', { name: 'Sign in to Pipeville CRM' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Sign in with Pipeville ID' }).getAttribute('href')).toBe('/auth/login?returnTo=%2Fdeals');
    expect(screen.getByText('Signs in through Pipeville ID')).toBeTruthy();
    expect(document.title).toBe('Sign in · Pipeville CRM');
  });

  it('AppSignedOut explains a denied access and offers another account', () => {
    render(<UIProvider app="crm" apps={suite}><AppSignedOut signIn={signIn} error="access_denied" /></UIProvider>);
    expect(screen.getByRole('heading', { name: "You don't have access to Pipeville CRM" })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Sign in with another account' }).getAttribute('href')).toBe('/auth/login?another=true');
    expect(document.title).toBe('Sign-in problem · Pipeville CRM');
  });

  it('AppSignedOut shows known and unknown problems, and no button when sign-in is not set up', () => {
    const { rerender } = render(<UIProvider app="crm" apps={suite}><AppSignedOut signIn={signIn} error="expired" detail="state mismatch" /></UIProvider>);
    expect(screen.getByRole('heading', { name: 'That sign-in took too long' })).toBeTruthy();
    expect(screen.getByText('state mismatch')).toBeTruthy();
    rerender(<UIProvider app="crm" apps={suite}><AppSignedOut signIn={signIn} error="weird" /></UIProvider>);
    expect(screen.getByRole('heading', { name: "Couldn't sign you in" })).toBeTruthy();
    rerender(<UIProvider app="crm" apps={suite}><AppSignedOut signIn={signIn} error="unavailable" /></UIProvider>);
    expect(screen.getByRole('heading', { name: 'Sign-in is not set up' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Sign in with Pipeville ID' })).toBeNull();
  });

  it('AppSignedOut after a plain sign-out, and ID shows no "signs in through" line', () => {
    render(<UIProvider app="id" apps={suite}><AppSignedOut signIn={signIn} /></UIProvider>);
    expect(screen.getByRole('heading', { name: "You're signed out" })).toBeTruthy();
    expect(screen.queryByText('Signs in through Pipeville ID')).toBeNull();
    expect(document.title).toBe('Signed out · Pipeville ID');
  });

  it('names and draws the sign-in service from UIProvider identity', () => {
    const identity = { name: 'Acme SSO', appId: 'sso', mark: <svg data-testid="sso-mark" /> };
    const { rerender } = render(<UIProvider app="crm" apps={suite} identity={identity}><AppSignIn signIn={signIn} /></UIProvider>);
    expect(screen.getByRole('link', { name: 'Sign in with Acme SSO' })).toBeTruthy();
    expect(screen.getByTestId('sso-mark')).toBeTruthy();
    expect(screen.getByText('Signs in through Acme SSO')).toBeTruthy();
    rerender(<UIProvider app="crm" apps={suite} identity={identity}><AppSignedOut signIn={signIn} error="unreachable" /></UIProvider>);
    expect(screen.getByRole('heading', { name: "Couldn't reach Acme SSO" })).toBeTruthy();
    rerender(<UIProvider app="sso" brand={{ name: 'Acme SSO' }} identity={identity}><AppSignedOut signIn={signIn} /></UIProvider>);
    expect(screen.queryByText('Signs in through Acme SSO')).toBeNull();
  });

  it('AppNotFound links home; an outside brand gets its own wordmark', () => {
    render(<UIProvider app="summit" brand={{ name: 'Summit', suite: null, mark: <svg data-testid="mark" /> }}><AppNotFound home="/start" /></UIProvider>);
    expect(screen.getByRole('link', { name: 'Go to the start page' }).getAttribute('href')).toBe('/start');
    expect(screen.getByTestId('mark')).toBeTruthy();
    expect(document.title).toBe('Not found · Summit');
  });
});

describe('Brand and ThemeToggle', () => {
  it('Brand links home with its full name, or stands alone', () => {
    const { rerender } = render(<Brand tag="crm" href="/" />);
    expect(screen.getByRole('link', { name: 'Pipeville CRM home' })).toBeTruthy();
    rerender(<Brand tag="id" small logo={<svg />} href="/" caret />);
    expect(screen.getByRole('link', { name: 'Pipeville ID home' }).className).toBe('pv-brand-words');
    rerender(<Brand name="Summit" tag="ops" logo={<svg />} />);
    expect(document.querySelector('.pv-brand-words')!.textContent).toBe('Summit ops');
  });

  it('Brand draws its mark as a circle, with the icon on it', () => {
    const { rerender } = render(<Brand tag="id" />);
    expect(document.querySelector('.pv-logo')!.childElementCount).toBe(0);
    rerender(<Brand tag="id" small icon={<svg data-testid="icon" />} href="/" />);
    const logo = document.querySelector('.pv-logo') as HTMLElement;
    expect(logo.contains(screen.getByTestId('icon'))).toBe(true);
    expect(logo.style.getPropertyValue('--pv-logo-size')).toBe('22px');
    expect(screen.getByRole('link', { name: 'Pipeville ID home' }).className).toBe('pv-brand pv-brand-sm');
  });

  it('ThemeToggle cycles system → light → dark → system', () => {
    localStorage.clear();
    render(<ThemeToggle compact />);
    const b = () => screen.getByRole('button');
    expect(b().getAttribute('title')).toBe('System theme');
    fireEvent.click(b());
    expect(b().getAttribute('title')).toBe('Light theme');
    fireEvent.click(b());
    expect(b().getAttribute('title')).toBe('Dark theme');
    fireEvent.click(b());
    expect(b().getAttribute('title')).toBe('System theme');
  });
});
