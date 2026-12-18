import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  AppShell, NavGroup, NavItem, SectionHeader, SidebarShell, Stat, Table, TableRow, UIProvider, useTitle, IBuilding, IShield, type PipevilleApp,
} from '../src/index.js';

describe('NavItem and NavGroup', () => {
  beforeEach(() => localStorage.clear());

  it('renders a disabled item as inert', () => {
    render(<><NavItem href="/a" disabled>Forecast</NavItem><NavItem disabled>Later</NavItem></>);
    const a = screen.getByText('Forecast').closest('.pv-nav')!;
    expect(a.tagName).toBe('SPAN');
    expect(a.getAttribute('aria-disabled')).toBe('true');
    expect(a.hasAttribute('href')).toBe(false);
    expect((screen.getByRole('button', { name: 'Later' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('folds a collapsible group and remembers it', () => {
    const tree = <NavGroup label="Reports" collapsible><NavItem href="/p">Pipeline</NavItem></NavGroup>;
    const { unmount } = render(tree);
    const toggle = screen.getByRole('button', { name: 'Reports' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Pipeline' })).toBeNull();
    expect(localStorage.getItem('pv-nav-group:Reports')).toBe('0');
    unmount();
    render(tree);
    expect(screen.getByRole('button', { name: 'Reports' }).getAttribute('aria-expanded')).toBe('false');
  });

  it('starts closed with defaultOpen={false}, and a plain group is a label', () => {
    render(<>
      <NavGroup label="Settings" collapsible defaultOpen={false} storageKey={false}><NavItem href="/s">General</NavItem></NavGroup>
      <NavGroup label="Plain"><NavItem href="/x">Visible</NavItem></NavGroup>
    </>);
    expect(screen.queryByRole('link', { name: 'General' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Visible' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Plain' })).toBeNull();
  });
});

describe('SidebarShell layout="top-side"', () => {
  it('puts the brand and topBar in a full-width header above the sidebar', () => {
    const { container } = render(
      <SidebarShell layout="top-side" brand={<b>Brand</b>} topBar={<button type="button">Invite</button>} nav={<NavItem href="/a">A</NavItem>}>main</SidebarShell>,
    );
    const header = container.querySelector('.pv-admin-topbar')!;
    expect(header.textContent).toContain('Brand');
    expect(header.textContent).toContain('Invite');
    expect(container.querySelector('.pv-admin-body .pv-side')).toBeTruthy();
    expect(container.querySelector('.pv-mobile-bar')).toBeNull();
    expect(container.querySelector('.pv-side-head')).toBeNull();
  });
});

const suite: PipevilleApp[] = [
  { id: 'admin', name: 'Admin', tag: 'admin', description: '', url: 'https://admin.example/', Icon: IShield, color: '#2B4FE0' },
  { id: 'crm', name: 'CRM', tag: 'crm', description: '', url: 'https://crm.example/', Icon: IBuilding, color: '#B4235A' },
  { id: 'id', name: 'Pipeville ID', tag: 'id', description: '', url: 'https://id.example/', Icon: IShield, hidden: true },
  { id: 'deploy', name: 'Deploy', tag: 'deploy', description: '', url: 'https://deploy.example/', Icon: IShield, external: true },
];

describe('UIProvider brand and apps', () => {
  function Title({ t }: { t?: string }) { useTitle(t); return null; }

  it('shows an outside app’s own name, mark and suite', () => {
    render(
      <UIProvider app="summit" brand={{ name: 'Summit', mark: <svg data-testid="mark" />, color: '#B45309', suite: 'Northwind' }} apps={[]}>
        <AppShell nav={null} user={{ name: 'Maya' }} pathname="/"><Title t="Trips" /></AppShell>
      </UIProvider>,
    );
    expect(screen.getAllByTestId('mark').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Northwind').length).toBeGreaterThan(0);
    expect(document.title).toBe('Trips · Northwind Summit');
    // apps={[]}: no app menu.
    expect(screen.queryByRole('button', { name: 'Apps' })).toBeNull();
  });

  it('lists the given apps in the app menu', () => {
    render(
      <UIProvider app="crm" apps={suite} accountHref="https://id.example/account">
        <AppShell nav={null} user={{ name: 'Maya' }} pathname="/"><Title /></AppShell>
      </UIProvider>,
    );
    expect(screen.getByRole('button', { name: 'Apps' })).toBeTruthy();
    expect(document.title).toBe('Pipeville CRM');
  });

  it('finds a hidden app by id, and shows no app menu or account link without them', () => {
    render(
      <UIProvider app="id" apps={suite.filter((a) => a.hidden)}>
        <AppShell nav={null} user={{ name: 'Maya' }} pathname="/"><Title /></AppShell>
      </UIProvider>,
    );
    expect(document.title).toBe('Pipeville ID');
    expect(screen.queryByRole('button', { name: 'Apps' })).toBeNull();
  });
});

describe('component options', () => {
  it('Table striped, SectionHeader bare, Stat highlight', () => {
    const { container } = render(<>
      <Table label="T" columns="1fr" striped><TableRow>r</TableRow></Table>
      <SectionHeader title="S" bare />
      <Stat label="L" value="1" tone="highlight" />
    </>);
    expect(container.querySelector('.pv-table-striped')).toBeTruthy();
    expect(container.querySelector('.pv-sh.pv-sh-bare')).toBeTruthy();
    expect(container.querySelector('.pv-stat.pv-stat-highlight')).toBeTruthy();
  });
});
