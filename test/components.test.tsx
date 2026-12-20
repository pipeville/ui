import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ActionMenu, Calendar, CommandPalette, ConfirmDialog, DatePicker, Dialog, Menu, MenuItem, MenuThemeSwitch, Popover, PopoverAnchor, PopoverItem, usePopover, ToastProvider, useToast, Tooltip, IconButton, SegmentedControl, type DateRange } from '../src/index.js';
import { Board } from '../src/board.js';

/** Exact accessible name of a December 2026 day button, e.g. "Friday, 18 December 2026". */
const day = (n: number) => new Date(Date.UTC(2026, 11, n)).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const TODAY = '2026-12-16';

describe('Dialog', () => {
  it('moves focus inside, closes on Escape and returns focus', async () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return <>
        <button type="button" onClick={() => setOpen(true)}>Edit</button>
        {open && <Dialog title="Edit client" description="Name and currency" onClose={() => setOpen(false)}><input aria-label="Name" /></Dialog>}
      </>;
    }
    render(<Host />);
    const opener = screen.getByRole('button', { name: 'Edit' });
    await userEvent.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'Edit client' });
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Name')));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it('closes on a backdrop click but not on a click inside', async () => {
    const onClose = vi.fn();
    render(<Dialog title="Edit" onClose={onClose}><input aria-label="Name" /></Dialog>);
    await userEvent.click(screen.getByLabelText('Name'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(document.querySelector('.pv-dialog-viewport')!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('confirms, showing an error the action throws', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('Wrong password')).mockResolvedValueOnce(undefined);
    render(<ConfirmDialog title="Delete client" confirmLabel="Delete" danger password onConfirm={onConfirm} onClose={onClose} />);
    const confirm = screen.getByRole('button', { name: 'Delete' });
    expect((confirm as HTMLButtonElement).disabled).toBe(true);
    await userEvent.type(screen.getByLabelText(/password/i), 'hunter2');
    await userEvent.click(confirm);
    expect(await screen.findByText('Wrong password')).toBeTruthy();
    await userEvent.click(confirm);
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(onConfirm).toHaveBeenLastCalledWith('hunter2');
  });
});

describe('CommandPalette', () => {
  it('filters, moves with arrows and runs the chosen item', async () => {
    const onClose = vi.fn();
    const refresh = vi.fn();
    const theme = vi.fn();
    render(<CommandPalette onClose={onClose} items={[
      { label: 'Refresh data', onSelect: refresh },
      { label: 'Switch theme', keywords: 'dark light', onSelect: theme },
      { label: 'Sign out', onSelect: vi.fn() },
    ]} />);
    const input = screen.getByRole('combobox', { name: 'Search' });
    await waitFor(() => expect(document.activeElement).toBe(input));
    await userEvent.type(input, 'dark');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Switch theme']);
    await userEvent.clear(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1].id);
    await userEvent.keyboard('{Enter}');
    expect(theme).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('closes on Escape once', async () => {
    const onClose = vi.fn();
    render(<CommandPalette onClose={onClose} items={[]} />);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('combobox')));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('Calendar', () => {
  it('picks a day by click and by keyboard', async () => {
    const onChange = vi.fn();
    render(<Calendar value="2026-12-10" onChange={onChange} today={TODAY} locale="en-GB" />);
    await userEvent.click(screen.getByRole('button', { name: day(18) }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-18');
    screen.getByRole('button', { name: day(10) }).focus();
    await userEvent.keyboard('{ArrowRight}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-18');
  });

  it('takes a range in either order, and from a shortcut', async () => {
    const onChange = vi.fn();
    render(<Calendar mode="range" value={null} onChange={onChange} today={TODAY} locale="en-GB"
      presets={[{ label: 'Last 7 days', value: (t) => ({ start: '2026-12-10', end: t }) }]} />);
    await userEvent.click(screen.getByRole('button', { name: day(20) }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: day(14) }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-14', end: '2026-12-20' } satisfies DateRange);
    await userEvent.click(screen.getByRole('option', { name: 'Last 7 days' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: TODAY });
  });

  it('refuses days outside min and max', () => {
    render(<Calendar value={null} onChange={() => {}} today={TODAY} locale="en-GB" min="2026-12-05" max="2026-12-20" />);
    expect((screen.getByRole('button', { name: day(4) }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: day(21) }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('DatePicker', () => {
  it('opens, picks, closes and returns focus; Escape closes only the calendar inside a Dialog', async () => {
    const onClose = vi.fn();
    function Form() {
      const [d, setD] = useState<string | null>(null);
      return <Dialog title="Edit" onClose={onClose}><DatePicker label="Deadline" value={d} onChange={setD} today={TODAY} locale="en-GB" /></Dialog>;
    }
    render(<Form />);
    const trigger = screen.getByRole('button', { name: 'Deadline: Pick a date' });
    await userEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Deadline' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Deadline' })).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: day(24) }));
    expect(screen.getByRole('button', { name: 'Deadline: 24 Dec 2026' })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Deadline: 24 Dec 2026' }));
  });
});

describe('Menu', () => {
  // jsdom: user-event's pointer sequence doesn't open Base UI menus (real browsers do), so these use the keyboard
  // and fireEvent.click.
  it('opens from the keyboard, moves with arrows, runs an item and returns focus', async () => {
    const rename = vi.fn();
    const remove = vi.fn();
    render(<ActionMenu label="Actions"><MenuItem onClick={rename}>Rename</MenuItem><MenuItem danger onClick={remove}>Remove</MenuItem></ActionMenu>);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    expect(menu).toBeTruthy();
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Rename'));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(remove).toHaveBeenCalledOnce();
    expect(rename).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('opens on click, closes on Escape, and keeps the theme switch open', async () => {
    render(<Menu label="Account" trigger={(open) => <button type="button">Account {open ? 'open' : 'closed'}</button>}>
      <MenuItem href="/account">Your account</MenuItem><MenuThemeSwitch />
    </Menu>);
    fireEvent.click(screen.getByRole('button', { name: /Account/ }));
    expect(await screen.findByRole('menu', { name: 'Account' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Account open' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menuitem', { name: 'Your account' }).getAttribute('href')).toBe('/account');
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Dark theme' }));
    expect(screen.getByRole('menuitemradio', { name: 'Dark theme' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('menu')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });
});

describe('Popover', () => {
  function Picker({ onPick }: { onPick: (v: string) => void }) {
    const { open, setOpen, anchor } = usePopover();
    return (
      <PopoverAnchor anchor={anchor}>
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Range</button>
        <Popover open={open} label="Ranges">
          {['7 days', '30 days'].map((r) => <PopoverItem key={r} onClick={() => { onPick(r); setOpen(false); }}>{r}</PopoverItem>)}
        </Popover>
      </PopoverAnchor>
    );
  }

  it('opens above the page (portalled out of its anchor), picks, and closes on Escape and outside clicks', async () => {
    const onPick = vi.fn();
    render(<><Picker onPick={onPick} /><p>Elsewhere</p></>);
    const trigger = screen.getByRole('button', { name: 'Range' });
    await userEvent.click(trigger);
    const panel = await screen.findByRole('dialog', { name: 'Ranges' });
    expect(trigger.parentElement!.contains(panel)).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: '30 days' }));
    expect(onPick).toHaveBeenCalledWith('30 days');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(trigger);
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(trigger);
    await screen.findByRole('dialog');
    await userEvent.click(screen.getByText('Elsewhere'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('renders a form when given onSubmit', async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(<Popover open label="Save" onSubmit={onSubmit}><input aria-label="Name" /><button type="submit">Save</button></Popover>);
    const form = await screen.findByRole('form', { name: 'Save' }).catch(() => document.querySelector('form'));
    expect(form?.tagName).toBe('FORM');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe('SegmentedControl', () => {
  it('reports the chosen tab, and moves with arrow keys', async () => {
    const onChange = vi.fn();
    render(<SegmentedControl label="Range" value="7d" onChange={onChange} options={[{ value: '7d', label: '7 days' }, { value: '30d', label: '30 days' }]} />);
    expect(screen.getByRole('tablist', { name: 'Range' })).toBeTruthy();
    await userEvent.click(screen.getByRole('tab', { name: '30 days' }));
    expect(onChange).toHaveBeenLastCalledWith('30d');
    screen.getByRole('tab', { name: '7 days' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: '30 days' }));
  });

  it('works as a radio group with number values', async () => {
    const onChange = vi.fn();
    render(<SegmentedControl kind="radio" label="Retention" value={30} onChange={onChange} options={[{ value: 30, label: '30 days' }, { value: 90, label: '90 days' }]} />);
    expect(screen.getByRole('radio', { name: '30 days' }).getAttribute('aria-checked')).toBe('true');
    await userEvent.click(screen.getByRole('radio', { name: '90 days' }));
    expect(onChange).toHaveBeenLastCalledWith(90);
  });
});

describe('Toast', () => {
  it('shows a confirmation and an error', async () => {
    function Buttons() {
      const toast = useToast();
      return <><button type="button" onClick={() => toast('Saved')}>ok</button><button type="button" onClick={() => toast('Could not save', 'err')}>err</button></>;
    }
    render(<ToastProvider><Buttons /></ToastProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'ok' }));
    await userEvent.click(screen.getByRole('button', { name: 'err' }));
    // Base UI also copies the text into a screen-reader live region, so look inside the toasts.
    await waitFor(() => expect(document.querySelectorAll('[data-pv="toast"]').length).toBe(2));
    const kinds = [...document.querySelectorAll('[data-pv="toast"]')].map((t) => [t.textContent, t.getAttribute('data-kind')]);
    expect(kinds).toEqual(expect.arrayContaining([['Saved', 'ok'], ['Could not save', 'err']]));
  });
});

describe('Tooltip', () => {
  it('opens on keyboard focus and drops the native title', async () => {
    render(<Tooltip content="Copy the snippet"><IconButton label="Copy"><span>c</span></IconButton></Tooltip>);
    const btn = screen.getByRole('button', { name: 'Copy' });
    expect(btn.getAttribute('title')).toBe('');
    await userEvent.tab();
    expect(await screen.findByText('Copy the snippet')).toBeTruthy();
  });
});

describe('Board', () => {
  it('lays cards out by column and moves one with the keyboard', async () => {
    const onMove = vi.fn();
    const items = [{ id: 'a', title: 'Brief', col: 'todo' as const }, { id: 'b', title: 'Design', col: 'doing' as const }];
    render(<Board label="Tasks" columns={[{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'Doing', empty: 'Nothing' }]} items={items}
      getId={(t) => t.id} getColumn={(t) => t.col} getLabel={(t) => t.title} onMove={onMove} renderItem={(t) => t.title} />);
    expect(screen.getByRole('listitem', { name: 'To do' }).textContent).toContain('Brief');
    expect(screen.getByRole('listitem', { name: 'Doing' }).textContent).toContain('Design');
    const card = screen.getByRole('button', { name: 'Brief' });
    expect(card.getAttribute('aria-roledescription')).toBe('Movable card');
    // jsdom has no layout, so a keyboard drop can't land on a column here; this checks lifting and cancelling.
    card.focus();
    await act(async () => { await userEvent.keyboard(' '); });
    await act(async () => { await userEvent.keyboard('{Escape}'); });
    expect(onMove).not.toHaveBeenCalled();
  });
});
