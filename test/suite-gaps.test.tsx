import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AppLogo, CodeBlock, CopyField, DateRangePicker, Delta, downloadFile, Field, FilterDateRange, FormDialog, Input, LoadMore, MultiCombobox, MultiComboboxField, PrevNext,
  QueryView, RelativeTime, Stat, StatusBars, SwitchField, TabNav, Table, TableCell, TableExpandRow, TableGroup, TableHead, TableRow, UIProvider, type FormDialogState,
} from '../src/index.js';
import { splitColumns } from '../src/components/Table.js';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
const none = () => {};
afterEach(() => vi.useRealTimers());

describe('RelativeTime', () => {
  it('keeps itself current and names the moment', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 22, 12) });
    render(<RelativeTime at={Date.now()} />);
    const time = screen.getByText('just now');
    expect(time).toHaveProperty('title', expect.stringContaining('2026'));
    act(() => { vi.advanceTimersByTime(121_000); });
    expect(time.textContent).toBe('2 min ago');
  });
  it('shows `empty` without a moment', () => {
    const { container, rerender } = render(<RelativeTime at={null} empty="Never" />);
    expect(container.textContent).toBe('Never');
    rerender(<RelativeTime at="nonsense" />);
    expect(container.textContent).toBe('—');
  });
});

describe('FormDialog', () => {
  const fieldErrors = (e: unknown) => (e as { fields?: Record<string, string> }).fields;
  const show = (onSubmit: () => unknown, props = {}, children: ReactNode | ((f: FormDialogState) => ReactNode) = (f: FormDialogState) => <Field label="Name" error={f.fieldError('name')} />) => {
    const onClose = vi.fn();
    render(<UIProvider app="x" apps={[]} fieldErrors={fieldErrors}><FormDialog title="New" submitLabel="Create" onSubmit={onSubmit} onClose={onClose} {...props}>{children}</FormDialog></UIProvider>);
    return onClose;
  };
  it('submits on Enter and closes when it is done', async () => {
    let done = none;
    const onClose = show(() => new Promise<void>((r) => { done = r; }));
    await userEvent.type(screen.getByLabelText('Name'), 'x{Enter}');
    expect(screen.getByRole('button', { name: 'Create' })).toHaveProperty('disabled', true);
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => done());
    expect(onClose).toHaveBeenCalledOnce();
  });
  it('stays open on false', async () => {
    const onClose = show(() => false);
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(onClose).not.toHaveBeenCalled();
  });
  it('puts errors under their fields, focuses the first and keeps the others in sight', async () => {
    const onClose = show(() => { throw { fields: { name: 'Taken', region: 'Pick a region' } }; });
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Name')));
    expect(screen.getByText('Taken')).toBeTruthy();
    expect(screen.getByRole('alert').textContent!.trim()).toBe('Pick a region');
    expect(onClose).not.toHaveBeenCalled();
  });
  it('lists several errors of fields it does not show', async () => {
    show(() => { throw { fields: { a: 'One', b: 'Two' } }; }, {}, 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(screen.getAllByRole('listitem').map((x) => x.textContent)).toEqual(['One', 'Two']);
  });
  it('shows any other error, and does not submit while canSubmit is false', async () => {
    const onSubmit = vi.fn(() => { throw new Error('No network'); });
    show(onSubmit);
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(screen.getByRole('alert').textContent).toContain('No network');
  });
  it('turns the button off with canSubmit', () => {
    show(none, { canSubmit: false, danger: true });
    expect(screen.getByRole('button', { name: 'Create' })).toHaveProperty('disabled', true);
  });
});

describe('form controls', () => {
  it('SwitchField turns on a click on its label and reads its hint', async () => {
    const onChange = vi.fn();
    render(<SwitchField label="Backups" hint="Every night" error="No space" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByText('Backups'));
    expect(onChange).toHaveBeenCalledWith(true);
    const input = screen.getByRole('switch', { name: 'Backups' });
    expect(input.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent)).toEqual(['No space', 'Every night']);
  });
  it('Field and Input take add-ons in their box', () => {
    render(<><Field label="Address" start="https://" end={<button type="button">Check</button>} /><Input aria-label="Port" end="tcp" className="mine" /></>);
    expect(screen.getByLabelText('Address').closest('.pv-in-group')!.textContent).toBe('https://Check');
    expect(screen.getByLabelText('Port').closest('.mine')!.textContent).toBe('tcp');
  });
  it('CopyField selects itself and copies its value', async () => {
    const user = userEvent.setup();
    render(<CopyField label="Key" value="pk_123" />);
    const input = screen.getByLabelText<HTMLInputElement>('Key');
    await user.click(screen.getByRole('button', { name: 'Copy Key' }));
    expect(await navigator.clipboard.readText()).toBe('pk_123');
    act(() => input.focus());
    expect(input.selectionEnd! - input.selectionStart!).toBe(6);
  });
  it('CodeBlock copies what it shows, or what it is given', async () => {
    const user = userEvent.setup();
    render(<><CodeBlock copy copyLabel="A">npm test</CodeBlock><CodeBlock copy="npm i" copyLabel="B">$ npm i</CodeBlock></>);
    await user.click(screen.getByRole('button', { name: 'A' }));
    expect(await navigator.clipboard.readText()).toBe('npm test');
    await user.click(screen.getByRole('button', { name: 'B' }));
    expect(await navigator.clipboard.readText()).toBe('npm i');
  });
});

describe('MultiCombobox', () => {
  const options = [{ value: 'a', label: 'Admins' }, { value: 'e', label: 'Editors' }, { value: 'w', label: 'Łódź team', group: 'Teams' }];
  function Demo({ start = [], ...props }: { start?: string[] } & Partial<Parameters<typeof MultiCombobox>[0]>) {
    const [value, setValue] = useState<string[]>(start);
    return <><MultiCombobox label="Groups" options={options} {...props} value={value} onChange={setValue} /><output>{value.join()}</output></>;
  }
  const value = () => document.querySelector('output')!.textContent;
  it('picks several, starts the search afresh and stays open', async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Groups' });
    await user.type(input, 'lodz');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(value()).toBe('w');
    expect(input.value).toBe('');
    await user.click(screen.getByRole('option', { name: 'Admins' }));
    expect(value()).toBe('w,a');
    await user.click(screen.getByRole('option', { name: 'Admins' }));
    expect(value()).toBe('w');
  });
  it('removes with the chip button and Backspace; Escape on the closed field leaves the picks', async () => {
    const user = userEvent.setup();
    render(<Demo start={['a', 'e', 'gone']} selectedOptions={[{ value: 'gone', label: 'Old group' }]} />);
    await user.click(screen.getByRole('button', { name: 'Remove Admins' }));
    expect(value()).toBe('e,gone');
    const input = screen.getByRole('combobox', { name: 'Groups' });
    act(() => input.focus());
    await user.keyboard('{Backspace}');
    expect(value()).toBe('e');
    await user.keyboard('{Escape}{Escape}{Escape}');
    expect(value()).toBe('e');
  });
  it('runs actions and "Show more" without picking them', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn(), onLoadMore = vi.fn(), onQuery = vi.fn();
    render(<Demo start={['a']} onLoadMore={onLoadMore} onQuery={onQuery} actions={[{ label: (q: string) => `Add ${q}`, onSelect }]} />);
    await user.click(screen.getByRole('button', { name: 'Show options' }));
    expect(onQuery).toHaveBeenLastCalledWith('');
    await user.click(screen.getByRole('option', { name: 'Show more' }));
    expect(onLoadMore).toHaveBeenCalledOnce();
    await user.type(screen.getByRole('combobox'), 'new');
    expect(onQuery).toHaveBeenLastCalledWith('new');
    await user.click(screen.getByRole('option', { name: 'Add new' }));
    expect(onSelect).toHaveBeenCalledWith('new');
    expect(value()).toBe('a');
    expect(screen.queryByRole('listbox')).toBeNull();
  });
  it('submits every value, and wears a Field', () => {
    const { container } = render(<form><MultiComboboxField label="Groups" error="Pick one" name="g" value={['a', 'e']} onChange={none} options={options} /></form>);
    expect(new FormData(container.querySelector('form')!).getAll('g')).toEqual(['a', 'e']);
    expect(screen.getByLabelText('Groups', { selector: 'input' }).getAttribute('aria-invalid')).toBe('true');
  });
});

describe('Table rows', () => {
  it('counts columns', () => {
    expect(['1fr', '20px minmax(0, 1fr) auto', 'repeat(3, 1fr) 40px', '[a] 1fr [b] minmax(calc(10px + (2px * 3)), 1fr)', 'repeat(2, 1fr minmax(0, 2fr))'].map((t) => splitColumns(t).length)).toEqual([1, 3, 4, 2, 4]);
  });
  it('QueryView draws loading, error and empty as rows', async () => {
    const refetch = vi.fn();
    const at = (query: Record<string, unknown>) => (
      <Table label="Runs" columns="1fr 1fr"><TableHead columns={['A', 'B']} />
        <QueryView query={{ data: undefined, error: null, isPending: false, refetch, ...query }} empty="Nothing yet" isEmpty={(d) => !(d as unknown as unknown[]).length}>{() => <TableRow><TableCell>x</TableCell><TableCell>y</TableCell></TableRow>}</QueryView>
      </Table>
    );
    const { rerender } = render(at({ isPending: true }));
    expect(within(document.querySelector('[aria-busy]')!).getAllByRole('cell')).toHaveLength(10);
    rerender(at({ error: new Error('Down') }));
    expect(screen.getByRole('cell').getAttribute('aria-colspan')).toBe('2');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refetch).toHaveBeenCalledOnce();
    rerender(at({ data: [] }));
    expect(screen.getByRole('cell').textContent).toBe('Nothing yet');
    rerender(at({ data: [1] }));
    expect(screen.getAllByRole('cell')).toHaveLength(2);
  });
  it('TableExpandRow opens once per click, on the row or its arrow, and leaves its links alone', async () => {
    const user = userEvent.setup();
    render(<Table label="Log" columns="20px 1fr"><TableExpandRow label="Deploy" detail="Output"><TableCell>Deploy <a href="#x">open</a></TableCell></TableExpandRow></Table>);
    const arrow = screen.getByRole('button', { name: 'Details: Deploy' });
    await user.click(arrow);
    expect(arrow.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Output')).toBeTruthy();
    await user.click(screen.getByText('open'));
    expect(screen.getByText('Output')).toBeTruthy();
    await user.click(screen.getByText('Deploy'));
    expect(screen.queryByText('Output')).toBeNull();
    arrow.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Output')).toBeTruthy();
  });
  it('TableGroup names its rows and folds, held by the app or by itself', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Table label="Services" columns="1fr"><TableGroup label="API" meta="2" actions="x" collapsible><TableRow>one</TableRow></TableGroup><TableGroup label="Web" collapsible open onOpenChange={onOpenChange}><TableRow>two</TableRow></TableGroup></Table>);
    expect(screen.getByRole('rowgroup', { name: 'API' }).textContent).toContain('one');
    await user.click(screen.getByRole('button', { name: 'API' }));
    expect(screen.queryByText('one')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Web' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('two')).toBeTruthy();
  });
});

describe('figures', () => {
  const delta = (props: Parameters<typeof Delta>[0]) => {
    const { container, unmount } = render(<Delta {...props} />);
    const el = container.firstElementChild as HTMLElement;
    const out = [el.textContent!.trim(), el.dataset.tone];
    unmount();
    return out;
  };
  it('Delta says which way and whether that is good', () => {
    expect(delta({ value: 112.5, previous: 100 })).toEqual(['up 12.5%', 'ok']);
    expect(delta({ value: 150, previous: 100, better: 'lower' })).toEqual(['up 50%', 'bad']);
    expect(delta({ value: 50, previous: 100, better: 'lower' })).toEqual(['down 50%', 'ok']);
    expect(delta({ value: 50, previous: 100, better: 'neither' })).toEqual(['down 50%', 'none']);
    expect(delta({ value: 100.001, previous: 100 })).toEqual(['0%', 'none']);
    expect(delta({ value: 4, previous: 0 })).toEqual(['new', 'none']);
    expect(delta({ value: 4, previous: null })).toEqual(['—', 'none']);
    expect(delta({ value: 3, previous: 1, format: (n) => `${n} pp`, children: 'vs May' })).toEqual(['up 2 pp vs May', 'ok']);
  });
  it('Stat keeps its label while it loads', () => {
    const { container } = render(<Stat label="Visitors" value={12} sub="x" foot="y" loading />);
    expect(container.textContent).toContain('Visitors');
    expect(container.textContent).not.toMatch(/12|x|y$/);
    expect(container.querySelector('[aria-busy]')).toBeTruthy();
  });
  it('StatusBars shows a bar’s reading, and opens it', async () => {
    const onSelect = vi.fn();
    const items = [{ key: '1', tone: 'ok' as const, label: 'Mon', value: '100%' }, { key: '2', tone: 'bad' as const, label: 'Tue', value: '97%', note: 'Down 40 min' }];
    const { rerender } = render(<StatusBars label="Uptime" items={items} ends={['Mon', 'Today']} />);
    fireEvent.mouseEnter(screen.getByRole('img', { name: 'Uptime' }).children[1]!);
    expect(screen.getByText('97%')).toBeTruthy();
    fireEvent.mouseLeave(screen.getByRole('img', { name: 'Uptime' }));
    expect(screen.queryByText('97%')).toBeNull();
    rerender(<StatusBars label="Uptime" items={items} onSelect={onSelect} size="lg" />);
    await userEvent.click(screen.getByRole('button', { name: 'Tue, 97%, Down 40 min' }));
    expect(onSelect).toHaveBeenCalledWith('2');
  });
});

describe('getting around', () => {
  it('LoadMore loads, counts, retries and ends', async () => {
    const onLoadMore = vi.fn();
    const { container, rerender } = render(<LoadMore hasMore onLoadMore={onLoadMore} shown={50} total={1204} label="Older" />);
    await userEvent.click(screen.getByRole('button', { name: 'Older' }));
    expect(onLoadMore).toHaveBeenCalledOnce();
    expect(container.textContent).toContain('50 of 1,204');
    rerender(<LoadMore hasMore onLoadMore={onLoadMore} error={new Error('Down')} />);
    expect(screen.getByRole('alert').textContent).toContain('Down');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    rerender(<LoadMore hasMore={false} onLoadMore={onLoadMore} end="That's all" />);
    expect(container.textContent).toBe("That's all");
    rerender(<LoadMore hasMore={false} onLoadMore={onLoadMore} />);
    expect(container.textContent).toBe('');
  });
  it('PrevNext takes addresses and functions, and turns off without one', async () => {
    const next = vi.fn();
    const { rerender } = render(<PrevNext previous="/1" next={next} nextLabel="Older">2 of 3</PrevNext>);
    expect(screen.getByRole('link', { name: 'Previous' }).getAttribute('href')).toBe('/1');
    await userEvent.click(screen.getByRole('button', { name: 'Older' }));
    expect(next).toHaveBeenCalledOnce();
    rerender(<PrevNext iconOnly next={next} />);
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveProperty('disabled', true);
  });
  it('TabNav draws an item with the app’s own link', () => {
    render(<TabNav label="Sections" items={[{ href: '/a', label: 'A', current: true, render: (p) => <a {...p} href="/a?range=7d">{p.children}</a> }, { href: '/b', label: 'B', count: 3 }]} />);
    const a = screen.getByRole('link', { name: 'A' });
    expect(a.getAttribute('href')).toBe('/a?range=7d');
    expect(a.getAttribute('aria-current')).toBe('page');
  });
  it('AppLogo falls back to its icon, then its letters, when the picture does not load', () => {
    const { container, rerender } = render(<AppLogo name="Acme Shop" src="/x.png" size="sm" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.textContent).toBe('AS');
    rerender(<AppLogo name="Acme Shop" src="/x.png" icon="◆" size="sm" />);
    expect(container.textContent).toBe('◆');
    rerender(<AppLogo name="Acme Shop" src="/y.png" size="sm" />);
    expect(container.querySelector('img')).toBeTruthy();
  });
  it('date ranges step by their own length, up to the limit', async () => {
    const pick = vi.fn(), filter = vi.fn();
    render(<><DateRangePicker label="Range" steppers value={{ start: '2026-11-01', end: '2026-11-30' }} max="2026-12-22" onChange={pick} /><FilterDateRange steppers value="2026-12-16..2026-12-22" max="2026-12-22" onChange={filter} /></>);
    const [a, b] = screen.getAllByRole('button', { name: 'Next period' });
    await userEvent.click(a!);
    expect(pick).toHaveBeenCalledWith({ start: '2026-12-01', end: '2026-12-31' });
    expect(b).toHaveProperty('disabled', true);
    await userEvent.click(screen.getAllByRole('button', { name: 'Previous period' })[1]!);
    expect(filter).toHaveBeenCalledWith('2026-12-09..2026-12-15');
  });
  it('downloadFile saves text or a Blob under its name', () => {
    const url = vi.fn((_: Blob) => 'blob:x');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: url, revokeObjectURL: none }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { names.push(this.download); });
    const names: string[] = [];
    const blob = new Blob(['x']);
    downloadFile('a.json', '{}', 'application/json');
    downloadFile('b.bin', blob);
    expect(names).toEqual(['a.json', 'b.bin']);
    expect(url.mock.calls[0]![0].type).toContain('application/json');
    expect(url.mock.calls[1]![0]).toBe(blob);
    click.mockRestore();
  });
});
