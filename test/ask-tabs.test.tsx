import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CommandPalette, Dialog, IconButton, RadioCards, ShortcutSheet, SplitPane, Tabs, Textarea, UIProvider, confirmDialog, promptDialog, useHotkey, type PaletteItem,
} from '../src/index.js';

const ui = (children: ReactNode = null) => render(<UIProvider>{children}</UIProvider>);
/** Calls from outside React, as an app's store would. */
async function call<T>(fn: () => Promise<T>) {
  const box: { value?: T } = {};
  await act(async () => { void fn().then((v) => { box.value = v; }); });
  return box;
}
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));

describe('confirmDialog', () => {
  const question = { title: 'Delete it?', confirmLabel: 'Delete' };
  it('answers true, or false when cancelled or closed', async () => {
    ui();
    for (const [answer, value] of [[() => press('Delete'), true], [() => press('Cancel'), false], [() => userEvent.keyboard('{Escape}'), false]] as const) {
      const box = await call(() => confirmDialog(question));
      expect(screen.getByRole('dialog', { name: 'Delete it?' })).toBeTruthy();
      await answer();
      await waitFor(() => expect(box.value).toBe(value));
      expect(screen.queryByRole('dialog')).toBeNull();
    }
  });
  it('stays open with the error of onConfirm', async () => {
    ui();
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(undefined);
    const box = await call(() => confirmDialog({ ...question, onConfirm }));
    await press('Delete');
    expect((await screen.findByRole('alert')).textContent).toContain('Offline');
    expect(box.value).toBeUndefined();
    await press('Delete');
    await waitFor(() => expect(box.value).toBe(true));
  });
  it('shows over the dialog that is open, which stays', async () => {
    const onClose = vi.fn();
    ui(<Dialog title="Edit" onClose={onClose}><input aria-label="Name" /></Dialog>);
    const box = await call(() => confirmDialog(question));
    await press('Delete');
    await waitFor(() => expect(box.value).toBe(true));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Edit' })).toBeTruthy();
  });
  it('moves to the page when the dialog under it closes', async () => {
    const view = (open: boolean) => <UIProvider>{open && <Dialog title="Edit" onClose={() => {}}>x</Dialog>}</UIProvider>;
    const { rerender } = render(view(true));
    const box = await call(() => confirmDialog(question));
    rerender(view(false));
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(box.value).toBe(true));
  });
  it('asks one after another', async () => {
    ui();
    const first = await call(async () => (await confirmDialog(question)) && confirmDialog({ ...question, title: 'Really?' }));
    await press('Delete');
    await screen.findByRole('dialog', { name: 'Really?' });
    await press('Delete');
    await waitFor(() => expect(first.value).toBe(true));
  });
  it('answers false when the page goes, and rejects without a UIProvider', async () => {
    const { unmount } = ui();
    const box = await call(() => confirmDialog(question));
    unmount();
    await waitFor(() => expect(box.value).toBe(false));
    await expect(confirmDialog(question)).rejects.toThrow('UIProvider');
  });
});

describe('promptDialog', () => {
  const question = { title: 'Rename', label: 'Name', submitLabel: 'Save' };
  it('gives the text, checked first', async () => {
    ui();
    const box = await call(() => promptDialog({ ...question, defaultValue: 'Old', validate: (v) => (v === 'Bad' ? 'Taken' : null) }));
    const field = screen.getByRole('textbox', { name: 'Name' });
    expect((field as HTMLInputElement).value).toBe('Old');
    await userEvent.clear(field);
    expect((screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement).disabled).toBe(true);
    await userEvent.type(field, 'Bad{Enter}');
    expect(await screen.findByText('Taken')).toBeTruthy();
    await userEvent.type(field, 'ger{Enter}');
    await waitFor(() => expect(box.value).toBe('Badger'));
  });
  it('gives null when cancelled, and an empty text when optional', async () => {
    ui();
    const cancelled = await call(() => promptDialog(question));
    await press('Cancel');
    await waitFor(() => expect(cancelled.value).toBeNull());
    const empty = await call(() => promptDialog({ ...question, optional: true, multiline: true }));
    expect(screen.getByRole('textbox').tagName).toBe('TEXTAREA');
    await press('Save');
    await waitFor(() => expect(empty.value).toBe(''));
  });
});

describe('Tabs', () => {
  const items = [{ value: 'a', label: 'A', content: 'First' }, { value: 'b', label: 'B', count: 2, content: 'Second' }, { value: 'c', label: 'C', disabled: true }];
  it('keeps the open tab itself, from the first', async () => {
    const onChange = vi.fn();
    render(<Tabs label="Parts" items={items} onChange={onChange} />);
    expect(screen.getByRole('tabpanel').textContent).toBe('First');
    await userEvent.click(screen.getByRole('tab', { name: /B/ }));
    expect(screen.getByRole('tabpanel').textContent).toBe('Second');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('b');
  });
  it('or shows the one it is given', async () => {
    render(<Tabs label="Parts" items={items} value="b" />);
    await userEvent.click(screen.getByRole('tab', { name: 'A' }));
    expect(screen.getByRole('tab', { name: /B/ }).getAttribute('aria-selected')).toBe('true');
  });
});

it('RadioCards: one choice, named by its label and described by its text', async () => {
  const onChange = vi.fn();
  render(<RadioCards label="Who" value={null} onChange={onChange} options={[{ value: 'all', label: 'Everyone', description: 'Listed', icon: 'i', aside: 'Free' }, { value: 'me', label: 'Me', disabled: true }]} />);
  const card = screen.getByRole('radio', { name: 'Everyone' });
  expect(document.getElementById(card.getAttribute('aria-describedby')!)!.textContent).toBe('Listed');
  await userEvent.click(card);
  await userEvent.click(screen.getByRole('radio', { name: 'Me' }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith('all');
});

describe('Textarea grow', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('measures the text where the browser cannot', () => {
    vi.stubGlobal('CSS', { supports: () => false });
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(120);
    const onInput = vi.fn();
    render(<Textarea aria-label="Note" grow maxRows={6} onInput={onInput} />);
    const area = screen.getByRole('textbox');
    expect(area.style.height).toBe('120px');
    expect(area.style.getPropertyValue('--textarea-max-rows')).toBe('6');
    fireEvent.input(area, { target: { value: 'x' } });
    expect(onInput).toHaveBeenCalled();
    vi.restoreAllMocks();
  });
  it('leaves it to the browser that can', () => {
    vi.stubGlobal('CSS', { supports: () => true });
    render(<Textarea aria-label="Note" grow />);
    expect(screen.getByRole('textbox').style.height).toBe('');
  });
});

describe('ShortcutSheet', () => {
  function Page({ on = true }: { on?: boolean }) {
    useHotkey('n', () => {}, { label: 'New post', group: 'Posts', enabled: on });
    useHotkey('s', () => {}, { mod: true, label: 'Save', group: 'Posts' });
    useHotkey('x', () => {});
    return <ShortcutSheet items={[{ key: 'ArrowDown', label: 'Next row', group: 'Lists' }]} />;
  }
  it('opens on ? with the labelled shortcuts that work now', async () => {
    const { rerender } = render(<UIProvider><Page /></UIProvider>);
    await userEvent.keyboard('?');
    const sheet = screen.getByRole('dialog', { name: 'Keyboard shortcuts' });
    expect(within(sheet).getAllByRole('term').map((x) => x.textContent)).toEqual(['Show the shortcuts', 'New post', 'Save', 'Next row']);
    expect(within(sheet).getByRole('region', { name: 'Posts' }).textContent).toContain('CtrlS');
    rerender(<UIProvider><Page on={false} /></UIProvider>);
    expect(within(sheet).queryByText('New post')).toBeNull();
    await userEvent.keyboard('?');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

it('IconButton pressed is a toggle', () => {
  render(<><IconButton label="Bold" pressed>B</IconButton><IconButton label="Copy">C</IconButton></>);
  expect(screen.getByRole('button', { name: 'Bold', pressed: true })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Copy' }).hasAttribute('aria-pressed')).toBe(false);
});

describe('CommandPalette with onQuery', () => {
  const picked = vi.fn();
  const items: PaletteItem[] = [
    { id: '1', label: 'Bread', detail: 'Posts', group: 'Content', status: 'Draft', picture: 'p', onSelect: () => picked('bread') },
    { label: 'Settings', group: 'Screens', onSelect: () => picked('settings') },
    { id: '2', label: 'Bread', group: 'Content', onSelect: () => picked('second') },
  ];
  it('shows every item under its group, in the order the arrows take', async () => {
    const onQuery = vi.fn();
    render(<CommandPalette items={items} onQuery={onQuery} onClose={() => {}} loading groupNotes={{ Content: '9 more' }} />);
    await userEvent.type(screen.getByRole('combobox'), 'zz');
    expect(onQuery.mock.calls).toEqual([['z'], ['zz']]);
    expect(within(screen.getByRole('group', { name: 'Content' })).getAllByRole('option')).toHaveLength(2);
    expect(screen.getByText('9 more')).toBeTruthy();
    expect(screen.getByRole('status')).toBeTruthy();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(picked).toHaveBeenCalledExactlyOnceWith('second');
  });
  it('keeps a result chosen when fewer come', async () => {
    const { rerender } = render(<CommandPalette items={items} onQuery={() => {}} onClose={() => {}} />);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    rerender(<CommandPalette items={items.slice(0, 1)} onQuery={() => {}} onClose={() => {}} />);
    expect(screen.getByRole('option').getAttribute('aria-selected')).toBe('true');
  });
  it('without it, detail is searched', async () => {
    render(<CommandPalette items={items} onClose={() => {}} />);
    await userEvent.type(screen.getByRole('combobox'), 'posts');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });
});

describe('SplitPane', () => {
  afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
  const bar = () => screen.getByRole('separator');
  const size = () => Number(bar().getAttribute('aria-valuenow'));
  it('moves by keys and by dragging, within its limits, and remembers', () => {
    vi.spyOn(HTMLElement.prototype, 'setPointerCapture').mockReturnValue();
    const onResize = vi.fn();
    const { unmount } = render(<SplitPane start="a" end="b" defaultSize={200} min={100} max={300} remember="t" onResize={onResize} />);
    fireEvent.keyDown(bar(), { key: 'ArrowRight' });
    expect(size()).toBe(216);
    fireEvent.keyDown(bar(), { key: 'ArrowLeft', shiftKey: true });
    expect(size()).toBe(152);
    fireEvent.keyDown(bar(), { key: 'a' });
    fireEvent.pointerDown(bar(), { button: 0, clientX: 10 });
    fireEvent.pointerMove(bar(), { clientX: 400 });
    fireEvent.pointerUp(bar());
    expect(size()).toBe(300);
    expect(onResize.mock.calls).toEqual([[216], [152], [300]]);
    unmount();
    render(<SplitPane start="a" end="b" defaultSize={200} min={100} max={300} remember="t" />);
    expect(size()).toBe(300);
    fireEvent.doubleClick(bar());
    expect(size()).toBe(200);
  });
  it('turns around when the end keeps its width', () => {
    render(<SplitPane start="a" end="b" sized="end" />);
    fireEvent.keyDown(bar(), { key: 'ArrowLeft' });
    expect(size()).toBe(296);
    fireEvent.keyDown(bar(), { key: 'Home' });
    expect(size()).toBe(160);
  });
});

it('a question asked by a handler in a dialog comes back to it', async () => {
  function Page() {
    const [open, setOpen] = useState(true);
    return open ? <Dialog title="Edit" onClose={() => {}} beforeClose={() => confirmDialog({ title: 'Discard?', confirmLabel: 'Discard' }).then((yes) => { if (yes) setOpen(false); return false; })}>x</Dialog> : <p>Closed</p>;
  }
  ui(<Page />);
  await userEvent.keyboard('{Escape}');
  await userEvent.click(await screen.findByRole('button', { name: 'Discard' }));
  expect(await screen.findByText('Closed')).toBeTruthy();
});
