// Tables, drawers, steps and the small extensions that came with them.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button, ButtonLink, Checkbox, Dialog, Disclosure, Drawer, Menu, MenuItem, NavGroup, NavItem, SectionHeader, SelectionBar, SidePanel, SidePanelLayout, SidebarShell, Stat, StatGrid, Stepper,
  Table, TableCell, TableHead, TableRow, TableSelectAll, TableSelectCell, buttonClass, useGridSelection, type Step,
} from '../src/index.js';

describe('Table', () => {
  it('a clickable row works from the keyboard and leaves the controls in it alone', async () => {
    const onClick = vi.fn(); const inner = vi.fn();
    const user = userEvent.setup();
    render(
      <Table label="Faktury" columns="1fr 1fr">
        <TableRow onClick={onClick}>
          <TableCell>FV 1</TableCell>
          <TableCell><button type="button" onClick={inner}>Usuń</button><input aria-label="Kwota" /><Menu label="Akcje" trigger={() => <button type="button">Akcje</button>}><MenuItem onClick={inner}>Kopiuj</MenuItem></Menu></TableCell>
        </TableRow>
        <TableRow><TableCell>FV 2</TableCell></TableRow>
      </Table>,
    );
    const [row, plain] = screen.getAllByRole('row');
    expect(row!.tabIndex).toBe(0);
    expect(plain!.hasAttribute('tabindex')).toBe(false);
    await user.click(screen.getByText('FV 1'));
    row!.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
    await user.click(screen.getByRole('button', { name: 'Usuń' }));
    await user.click(screen.getByRole('textbox'));
    await user.keyboard('1 {Enter}');
    screen.getByRole('button', { name: 'Akcje' }).focus();
    await user.keyboard('{Enter}');
    await user.click(await screen.findByRole('menuitem', { name: 'Kopiuj' }));
    expect(inner).toHaveBeenCalledTimes(2);
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('marks columns to align, the total and the selected row', () => {
    render(
      <Table label="t" columns="1fr 1fr 1fr" align={{ 1: 'center', 2: 'end' }} stickyHead>
        <TableHead columns={['a', 'b', 'c']} />
        <TableRow selected><TableCell>1</TableCell></TableRow>
        <TableRow total><TableCell>2</TableCell></TableRow>
      </Table>,
    );
    const table = screen.getByRole('table');
    expect([table.dataset.alignEnd, table.dataset.alignCenter]).toEqual(['3', '2']);
    expect(table.parentElement!.className).toContain('pv-table-sticky');
    expect(table.parentElement!.hasAttribute('data-fits')).toBe(true);
    expect(screen.getAllByRole('row').map((r) => r.className)).toEqual(['pv-tr pv-head', 'pv-tr pv-selected', 'pv-tr pv-total']);
  });

  it('selects rows: one, a range with Shift, all, none', async () => {
    const rows = ['a', 'b', 'c', 'd'];
    const open = vi.fn();
    function Rows() {
      const selection = useGridSelection(rows);
      return (
        <>
          <Table label="t" columns="auto 1fr">
            <TableHead columns={[<TableSelectAll key="all" selection={selection} />, 'Nazwa']} />
            {rows.map((id) => <TableRow key={id} onClick={open} selected={selection.has(id)}><TableSelectCell selection={selection} id={id} label={`Faktura ${id}`} /><TableCell>{id}</TableCell></TableRow>)}
          </Table>
          <SelectionBar selection={selection} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Rows />);
    const all = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all' });
    await user.click(screen.getByRole('checkbox', { name: 'Select Faktura a' }));
    expect(all.indeterminate).toBe(true);
    await user.keyboard('{Shift>}');
    await user.click(screen.getByRole('checkbox', { name: 'Select Faktura c' }));
    await user.keyboard('{/Shift}');
    expect(screen.getByText('3 selected')).toBeTruthy();
    await user.click(all);
    expect([all.checked, all.indeterminate]).toEqual([true, false]);
    expect(screen.getByText('4 selected')).toBeTruthy();
    await user.click(all);
    expect(screen.queryByText(/selected/)).toBeNull();
    expect(open).not.toHaveBeenCalled();
  });
});

describe('Drawer', () => {
  it('is a named dialog that closes with Escape and its button', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Drawer title="Faktura 12" subtitle="Orlen" width={640} onClose={onClose} actions={<Button>Edytuj</Button>} footer={<Button>Zapisz</Button>}><input aria-label="Kwota" /></Drawer>);
    const dialog = screen.getByRole('dialog', { name: 'Faktura 12' });
    expect(dialog.style.getPropertyValue('--drawer-width')).toBe('640px');
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe('Orlen');
    await user.click(screen.getByRole('button', { name: 'Close (Esc)' }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('beforeClose can refuse, now or later, and is asked once at a time', async () => {
    const onClose = vi.fn();
    let answer: boolean | Promise<boolean> = false;
    const beforeClose = vi.fn(() => answer);
    const user = userEvent.setup();
    render(<Drawer title="t" onClose={onClose} beforeClose={beforeClose}>x</Drawer>);
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    let settle!: (ok: boolean) => void;
    answer = new Promise((done) => { settle = done; });
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Close (Esc)' }));
    expect(beforeClose).toHaveBeenCalledTimes(2);
    settle(true);
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    answer = true;
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('a Dialog opens over it, and its Escape closes only the Dialog', async () => {
    const closeDrawer = vi.fn();
    function Both() {
      const [asking, setAsking] = useState(false);
      return <Drawer title="Faktura" onClose={closeDrawer}><Button onClick={() => setAsking(true)}>Usuń</Button>{asking && <Dialog title="Na pewno?" beforeClose={() => {}} onClose={() => setAsking(false)}>x</Dialog>}</Drawer>;
    }
    const user = userEvent.setup();
    render(<Both />);
    await user.click(screen.getByRole('button', { name: 'Usuń' }));
    await screen.findByRole('dialog', { name: 'Na pewno?' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Na pewno?' })).toBeNull());
    expect(closeDrawer).not.toHaveBeenCalled();
  });
});

describe('Stepper', () => {
  const steps = (current: string): Step[] => ['a', 'b', 'c'].map((key) => ({ key, title: `Krok ${key}`, summary: `Skrót ${key}`, content: `Treść ${key}`, state: key < current ? 'done' : key === current ? 'current' : key === 'c' ? 'locked' : 'todo' }));

  it('opens the current step, folds the rest, and follows it on', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Stepper label="Zamknięcie" steps={steps('a')} />);
    expect(screen.getByRole('list', { name: 'Zamknięcie' })).toBeTruthy();
    expect(screen.getAllByRole('listitem').map((li) => li.getAttribute('aria-current'))).toEqual(['step', null, null]);
    expect(screen.getByRole('button', { name: 'Krok a, Current step' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.queryByText('Skrót a')).toBeNull();
    // Locked: not a button, but it says what it waits for.
    expect(screen.queryByRole('button', { name: /Krok c/ })).toBeNull();
    expect(screen.getByText('Skrót c')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Krok b, To do' }));
    expect(screen.getByRole('button', { name: /Krok a/ }).getAttribute('aria-expanded')).toBe('false');
    rerender(<Stepper label="Zamknięcie" steps={steps('c')} />);
    expect(screen.getByRole('button', { name: 'Krok c, Current step' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'Krok a, Done' }).getAttribute('aria-expanded')).toBe('false');
  });

  it('can be controlled, and compact shows the titles only', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Stepper label="x" steps={steps('b')} open={null} onOpenChange={onOpenChange} />);
    await userEvent.setup().click(screen.getByRole('button', { name: /Krok a/ }));
    expect(onOpenChange).toHaveBeenCalledWith('a');
    expect(screen.getByRole('button', { name: /Krok a/ }).getAttribute('aria-expanded')).toBe('false');
    rerender(<Stepper label="x" steps={steps('b')} compact />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByText('Skrót a')).toBeNull();
  });
});

describe('SidebarShell', () => {
  it('skips to the content without touching the address', () => {
    window.location.hash = '#/faktury';
    render(<SidebarShell brand="b" nav={null}>x</SidebarShell>);
    const link = screen.getByRole('link', { name: 'Skip to content' });
    fireEvent.click(link);
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(window.location.hash).toBe('#/faktury');
  });
  it('dark chrome covers the bar and the sidebar, not the page', () => {
    render(<SidebarShell brand="b" nav={null} layout="top-side" chrome="dark" topBarStart={<span>Firma</span>}>Strona</SidebarShell>);
    expect(screen.getByText('Firma').closest('[data-theme="dark"]')).toBeTruthy();
    expect(screen.getByRole('navigation').closest('[data-theme="dark"]')).toBeTruthy();
    expect(screen.getByRole('main').closest('[data-theme]')).toBeNull();
  });
});

describe('NavGroup', () => {
  const group = (props: object) => <NavGroup label="Rejestry" collapsible {...props}><NavItem href="/x">VAT</NavItem></NavGroup>;
  const open = () => screen.getByRole('button', { name: 'Rejestry' }).getAttribute('aria-expanded') === 'true';

  it('opens while active, then goes back to what was remembered', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    const { rerender } = render(group({ defaultOpen: false }));
    expect(open()).toBe(false);
    rerender(group({ defaultOpen: false, active: true }));
    expect(open()).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Rejestry' }));
    expect(open()).toBe(false);
    expect(localStorage.length).toBe(0);
    rerender(group({ defaultOpen: false, active: false }));
    expect(open()).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Rejestry' }));
    expect(localStorage.getItem('pv-nav-group:Rejestry')).toBe('1');
  });
  it('can be controlled', async () => {
    const onOpenChange = vi.fn();
    render(<NavGroup label="Rejestry" open={false} onOpenChange={onOpenChange}>x</NavGroup>);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Rejestry' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(open()).toBe(false);
  });
});

describe('small extensions', () => {
  it('a controlled Disclosure only asks', async () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(<Disclosure summary="Więcej" badge="3" open={false} onOpenChange={onOpenChange}>x</Disclosure>);
    const details = container.querySelector('details')!;
    await userEvent.setup().click(screen.getByText('Więcej'));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(details.open).toBe(false);
    // Opened by the browser (find in page).
    details.open = true;
    fireEvent(details, new Event('toggle'));
    expect(details.open).toBe(false);
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    rerender(<Disclosure summary="Więcej" badge="3" open onOpenChange={onOpenChange}>x</Disclosure>);
    expect(details.open).toBe(true);
    expect(container.querySelector('.pv-disclosure-badge')!.textContent).toBe('3');
  });
  it('an inline Button is a link variant unless told otherwise', () => {
    render(<><Button inline>a</Button><Button inline variant="ghost">b</Button><ButtonLink inline href="/">c</ButtonLink></>);
    expect(screen.getByRole('button', { name: 'a' }).className).toBe('pv-btn-ghost pv-btn-link pv-btn-inline');
    expect(screen.getByRole('button', { name: 'b' }).className).toBe('pv-btn-ghost pv-btn-inline');
    expect(screen.getByRole('link').className).toBe(buttonClass({ inline: true }));
  });
  it('StatGrid fits columns by width, Stat has xs', () => {
    const { container } = render(<StatGrid minWidth={160}><Stat size="xs" label="l" value={1} /></StatGrid>);
    expect(container.querySelector<HTMLElement>('.pv-stats-fit')!.style.getPropertyValue('--stat-min')).toBe('160px');
    expect(container.querySelector('.pv-stat-xs')).toBeTruthy();
  });
  it('Checkbox keeps its hidden label for screen readers', () => {
    render(<Checkbox hideLabel>Zapłacona</Checkbox>);
    expect(screen.getByRole('checkbox', { name: 'Zapłacona' })).toBeTruthy();
    expect(screen.getByText('Zapłacona').className).toBe('pv-sr-only');
  });
  it('SectionHeader explains itself after the title, outside the heading', () => {
    render(<SectionHeader title="Saldo" info="Bez korekt" />);
    expect(screen.getByRole('heading').textContent).toBe('Saldo');
    expect(screen.getByRole('button', { name: 'More information: Saldo' })).toBeTruthy();
  });
  it('SidePanel sets its width for the layout too', () => {
    const { container } = render(<SidePanelLayout panel={<SidePanel title="t" subtitle="s" width={480} onClose={() => {}}>x</SidePanel>}>y</SidePanelLayout>);
    const widths = ['.pv-side-panel-layout', '.pv-side-panel'].map((c) => container.querySelector<HTMLElement>(c)!.style.getPropertyValue('--side-panel-width'));
    expect(widths).toEqual(['min(480px, 100vw)', 'min(480px, 100vw)']);
    expect(screen.getByText('s').className).toBe('pv-side-panel-subtitle');
  });
});
