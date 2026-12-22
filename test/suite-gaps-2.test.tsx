import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  CardFoot, ChartLegend, Dialog, Drawer, Field, FormDialog, QueryCard, StatusBars, Table, TableCell, TableHead, TableRow, type StatusBarsItem,
} from '../src/index.js';
import { BarChart } from '../src/charts.js';

const none = () => {};

describe('Table phone', () => {
  const vars = (el: HTMLElement) => ['--cols', '--cols-phone', '--table-min-width', '--table-min-width-phone'].map((v) => el.style.getPropertyValue(v));
  it('leaves columns out by index and keeps the template of the others', () => {
    const { rerender } = render(<Table label="Incidents" columns="1fr repeat(2, 90px) minmax(0, 2fr)" minWidth={520} phone={{ hide: [1, 3] }}><TableHead columns={['a', 'b', 'c', 'd']} /></Table>);
    const table = screen.getByRole('table', { name: 'Incidents' });
    expect(table.dataset.phoneHide).toBe('2 4');
    expect(vars(table)).toEqual(['1fr repeat(2, 90px) minmax(0, 2fr)', '1fr 90px', '520px', '0px']);
    rerender(<Table label="Incidents" columns="1fr 90px" phone={{ hide: [1], columns: '2fr', minWidth: 200 }}><TableRow><TableCell>x</TableCell></TableRow></Table>);
    expect(vars(table)).toEqual(['1fr 90px', '2fr', '0px', '200px']);
  });
  it('says nothing without it', () => {
    render(<Table label="T" columns="1fr">x</Table>);
    expect(screen.getByRole('table').dataset.phoneHide).toBeUndefined();
  });
});

describe('QueryCard', () => {
  const card = (query: Parameters<typeof QueryCard<string[]>>[0]['query']) => (
    <QueryCard title="Projects" count={(d) => d.length} query={query} empty="No projects yet." foot={(d) => <CardFoot>{`${d.length} in all`}</CardFoot>} actions={<button>Add</button>}>
      {(d) => d.map((x) => <p key={x}>{x}</p>)}
    </QueryCard>
  );
  it('keeps its heading through loading, failed, empty and data', async () => {
    const refetch = vi.fn();
    const { rerender } = render(card({ data: undefined, error: null, isPending: true }));
    const region = screen.getByRole('region', { name: 'Projects' });
    expect(region.querySelector('[aria-busy]')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
    rerender(card({ data: undefined, error: new Error('Down'), isPending: false, refetch }));
    expect(screen.getByRole('alert').textContent).toContain('Down');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refetch).toHaveBeenCalledOnce();
    rerender(card({ data: [], error: null, isPending: false }));
    expect(region.textContent).toContain('No projects yet.');
    expect(region.textContent).not.toContain('in all');
    rerender(card({ data: ['One', 'Two'], error: null, isPending: false }));
    expect(screen.getByRole('heading').textContent).toBe('Projects 2');
    expect(region.textContent).toContain('2 in all');
    expect(screen.getByRole('region', { name: /Projects/ })).toBe(region);
  });
});

describe('StatusBars on a time axis', () => {
  const MIN = 60_000;
  const at = (min: number, tone: StatusBarsItem['tone'] = 'ok'): StatusBarsItem => ({ key: String(min), at: min * MIN, tone, label: `Run ${min}`, value: tone });
  const left = (el: Element) => (el as HTMLElement).style.left;
  const parts = (box: HTMLElement, part: string) => [...box.querySelectorAll(`[data-part="${part}"]`)];

  it('places items by time and hatches the silences', () => {
    const { container, rerender } = render(<StatusBars time label="Runs" items={[at(20), at(0), at(10, 'bad'), at(60), at(300)]} domain={[0, 100 * MIN]} gap={30 * MIN} gapLabel="Nothing ran" />);
    expect(parts(container, 'bar').map(left)).toEqual(['0%', '10%', '20%', '60%']); // sorted, and the one outside left out
    expect(parts(container, 'gap').map((g) => [left(g), (g as HTMLElement).style.width])).toEqual([['20%', '40%'], ['60%', '40%']]);
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/^Runs\. Nothing ran: .+\. Nothing ran: /);
    expect(container.querySelectorAll('.pv-status-bars-ends > span')).toHaveLength(3);
    rerender(<StatusBars time label="Runs" items={[at(60)]} domain={[0, 80 * MIN]} gap={30 * MIN} since={50 * MIN} ends={['Then', 'Now']} />);
    expect(parts(container, 'gap')).toHaveLength(0);
    expect(container.textContent).toBe('ThenNow');
    rerender(<StatusBars time label="Runs" items={[]} />);
    expect(parts(container, 'bar')).toHaveLength(0);
  });

  it('shows the reading or the gap under the pointer, a few px off too', () => {
    const onSelect = vi.fn();
    const { container } = render(<StatusBars time label="Runs" items={[at(0), at(10, 'bad'), at(100)]} gap={30 * MIN} onSelect={onSelect} />);
    const row = screen.getByRole('group');
    fireEvent.mouseMove(row, { clientX: 5 }); // no layout: nothing to hit
    expect(container.querySelector('.pv-chart-tip')).toBeNull();
    row.getBoundingClientRect = () => ({ left: 0, width: 1000 }) as DOMRect;
    fireEvent.mouseMove(row, { clientX: 104 });
    expect(container.querySelector('.pv-chart-tip')!.textContent).toBe('Run 10bad');
    fireEvent.click(row, { clientX: 104 });
    expect(onSelect.mock.calls).toEqual([['10']]);
    fireEvent.mouseMove(row, { clientX: 500 });
    expect(container.querySelector('.pv-chart-tip')!.textContent).toContain('Nothing recorded');
    fireEvent.click(row, { clientX: 500 });
    fireEvent.mouseMove(row, { clientX: 50 });
    expect(container.querySelector('.pv-chart-tip')).toBeNull();
    fireEvent.mouseLeave(row);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('is one Tab stop, with the arrow keys between bars', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<StatusBars time label="Runs" items={[at(0), at(10), at(20)]} onSelect={onSelect} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Run 20, ok' }));
    await user.keyboard('{ArrowLeft}{Enter}');
    expect(onSelect.mock.calls).toEqual([['10']]);
    await user.keyboard('{Home}{ArrowLeft}{ArrowRight}x');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Run 10, ok' }));
    expect(screen.getAllByRole('button').map((b) => b.tabIndex)).toEqual([-1, 0, -1]);
    await user.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it('ChartLegend can name the hatching', () => {
    const { container } = render(<ChartLegend items={[{ label: 'Nothing ran', hatched: true }, { label: 'Done', color: 'red' }]} />);
    expect([...container.querySelectorAll('i')].map((i) => i.className)).toEqual(['pv-hatched', '']);
  });
});

describe('dialogs', () => {
  it('FormDialog shows a note beside its buttons and starts in the field asked for', async () => {
    render(
      <FormDialog title="Invite" submitLabel="Send" note="Sends an email" initialFocus="email" onSubmit={none} onClose={none}>
        <Field label="Name" name="name" />
        <Field label="Email" name="email" />
      </FormDialog>,
    );
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Email')));
    expect(document.querySelector('[data-part="footer"] [data-part="note"]')!.textContent).toBe('Sends an email');
  });
  it('Dialog and Drawer take an id or a ref, and fall back to the first control', async () => {
    const ref = createRef<HTMLInputElement>();
    const a = render(<Dialog title="A" onClose={none} initialFocus="two"><input aria-label="one" /><input id="two" aria-label="two" /></Dialog>);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('two')));
    a.unmount();
    const b = render(<Drawer title="B" onClose={none} initialFocus={ref}><input aria-label="one" /><input ref={ref} aria-label="three" /></Drawer>);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('three')));
    b.unmount();
    render(<Dialog title="C" onClose={none} initialFocus="gone"><input aria-label="first" /></Dialog>);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('first')));
  });
});

it('a chart’s table links the rows that have a page', async () => {
  render(<BarChart label="Visits" data={[{ d: 'Mon', n: 3 }, { d: 'Tue', n: 4 }]} x="d" series={[{ key: 'n', label: 'Visits' }]} table tableHref={(r) => (r.d === 'Mon' ? `/days/${r.d}` : undefined)} />);
  await userEvent.click(screen.getByText('Show as table'));
  const rows = [...document.querySelectorAll('.pv-tr:not(.pv-head)')];
  expect(rows.map((r) => [r.tagName, r.getAttribute('href')])).toEqual([['A', '/days/Mon'], ['DIV', null]]);
});
