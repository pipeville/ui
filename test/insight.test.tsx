import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BarList, Disclosure, Heatmap, JsonView, QueryView, Meter, MeterStat, meterTone, StackedBar, Timeline, TimelineItem } from '../src/index.js';

describe('meterTone', () => {
  it('is ok, warn from 80%, bad at the limit (warn when going over is allowed), off without a value', () => {
    expect(meterTone(0.5)).toBe('ok');
    expect(meterTone(0.85)).toBe('warn');
    expect(meterTone(1.2)).toBe('bad');
    expect(meterTone(1.2, { hardLimit: false })).toBe('warn');
    expect(meterTone(null)).toBe('off');
  });
});

describe('Meter', () => {
  it('is a labelled meter only when given a label, and clamps the fill', () => {
    const { container, rerender } = render(<Meter value={150} max={100} label="Disk" />);
    const m = screen.getByLabelText('Disk');
    expect(m.getAttribute('role')).toBe('meter');
    expect(m.getAttribute('aria-valuenow')).toBe('150');
    expect((container.querySelector('.pv-meter-fill') as HTMLElement).style.width).toBe('100%');
    rerender(<Meter value={0.3} />);
    expect(container.querySelector('[role="meter"]')).toBeNull();
  });

  it('MeterStat picks its tone from the share', () => {
    const { container } = render(<MeterStat label="KV reads" value="91.8k" bar={{ value: 91_800, max: 100_000 }} />);
    expect(container.querySelector('.pv-meter')?.getAttribute('data-tone')).toBe('warn');
  });
});

describe('BarList', () => {
  const items = [{ key: '/', label: '/', value: '10', share: 1 }, { key: '/a', label: '/a', value: '5', share: 0.5 }];
  it('makes rows buttons with onSelect and marks the active one', () => {
    const onSelect = vi.fn();
    render(<BarList label="Pages" items={items} onSelect={onSelect} active="/a" />);
    const btn = screen.getByRole('button', { name: /\/a/ });
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getAllByRole('button')[0]!);
    expect(onSelect).toHaveBeenCalledWith('/');
  });
  it('shows the empty text with no items', () => {
    render(<BarList items={[]} empty="No pages" />);
    expect(screen.getByText('No pages')).toBeTruthy();
  });
});

it('StackedBar reads every share', () => {
  render(<StackedBar label="Devices" parts={[{ key: 'd', label: 'Desktop', value: 3 }, { key: 'm', label: 'Mobile', value: 1 }]} />);
  expect(screen.getByRole('img', { name: 'Devices: Desktop 75%, Mobile 25%' })).toBeTruthy();
});

it('Heatmap shades cells by level and describes them', () => {
  const { container } = render(<Heatmap label="Visits" rows={['Mon']} cols={['00', '01', '02']} values={[[0, 5, 10]]} describe={(v) => `${v} visits`} />);
  const cells = container.querySelectorAll('.pv-heat-row .pv-heat-cell');
  expect([...cells].map((c) => c.getAttribute('data-level'))).toEqual(['0', '3', '5']);
  expect(cells[2]!.getAttribute('title')).toBe('10 visits');
});

it('Timeline lists entries with their title, meta and time', () => {
  render(<Timeline label="Activity"><TimelineItem title="Kamil" meta="logged a call" time="2 h ago">Body</TimelineItem></Timeline>);
  expect(screen.getByRole('list', { name: 'Activity' })).toBeTruthy();
  expect(screen.getByText('logged a call · 2 h ago')).toBeTruthy();
  expect(screen.getByText('Body')).toBeTruthy();
});

describe('JsonView', () => {
  it('shows keys as words, booleans as yes/no, and collapses deep groups', () => {
    const { container } = render(<JsonView value={{ clientId: 'x', remember: true, a: { b: { c: 1 } } }} collapseFrom={2} />);
    expect(screen.getByText('client id')).toBeTruthy();
    expect(screen.getByText('yes')).toBeTruthy();
    const groups = container.querySelectorAll('details.pv-json-group');
    expect((groups[0] as HTMLDetailsElement).open).toBe(true);
    expect((groups[1] as HTMLDetailsElement).open).toBe(false);
  });
  it('toggles to the raw JSON', () => {
    render(<JsonView value={{ a: 1 }} raw />);
    fireEvent.click(screen.getByRole('button', { name: 'Show JSON' }));
    expect(screen.getByText(/"a": 1/)).toBeTruthy();
  });
});

describe('QueryView', () => {
  const kids = (d: string[]) => <p>{d.join(',')}</p>;
  it('shows loading, error with retry, empty and data', () => {
    const refetch = vi.fn();
    const { rerender } = render(<QueryView query={{ data: undefined, error: null, isPending: true }} loading={<p>loading</p>}>{kids}</QueryView>);
    expect(screen.getByText('loading')).toBeTruthy();
    rerender(<QueryView query={{ data: undefined, error: new Error('boom'), isPending: false, refetch }}>{kids}</QueryView>);
    fireEvent.click(screen.getByRole('button', { name: /Try again/ }));
    expect(refetch).toHaveBeenCalled();
    rerender(<QueryView query={{ data: [], error: null, isPending: false }} empty="Nothing">{kids}</QueryView>);
    expect(screen.getByText('Nothing')).toBeTruthy();
    rerender(<QueryView query={{ data: ['a', 'b'], error: new Error('stale'), isPending: false }}>{kids}</QueryView>);
    expect(screen.getByText('a,b')).toBeTruthy();
  });
});

it('Disclosure remembers its open state', () => {
  localStorage.removeItem('pv-disclosure:t');
  const { container, unmount } = render(<Disclosure summary="More" remember="t">Body</Disclosure>);
  const d = container.querySelector('details')!;
  d.open = true;
  fireEvent(d, new Event('toggle'));
  expect(localStorage.getItem('pv-disclosure:t')).toBe('1');
  unmount();
  const again = render(<Disclosure summary="More" remember="t">Body</Disclosure>);
  expect(again.container.querySelector('details')!.open).toBe(true);
});

describe('useAction feedback', () => {
  it('toasts on success and on failure when asked', async () => {
    const { ToastProvider, useAction: ua } = await import('../src/index.js');
    const { renderHook, act } = await import('@testing-library/react');
    const wrapper = ({ children }: { children: React.ReactNode }) => <ToastProvider>{children}</ToastProvider>;
    const ok = renderHook(() => ua(async (n: number) => n * 2, { success: (r) => `Got ${r}` }), { wrapper });
    await act(async () => { await ok.result.current.run(2); });
    expect((await screen.findAllByText('Got 4')).length).toBeGreaterThan(0);
    const bad = renderHook(() => ua(async () => { throw new Error('nope'); }, { error: true }), { wrapper });
    await act(async () => { await bad.result.current.run(); });
    expect((await screen.findAllByText('nope')).length).toBeGreaterThan(0);
    expect(bad.result.current.error).toBeInstanceOf(Error);
  });
});

describe('TreeRows', () => {
  type N = { id: string; children?: N[] };
  const items: N[] = [{ id: 'a', children: [{ id: 'a1' }, { id: 'a2', children: [{ id: 'a2x' }] }] }, { id: 'b' }];
  it('shows children of open parents and toggles them', async () => {
    const { Table, TreeRows } = await import('../src/index.js');
    render(<Table label="T" columns="1fr" tree><TreeRows items={items} getId={(n) => n.id} getChildren={(n) => n.children} renderCells={(n) => [n.id]} /></Table>);
    expect(screen.getByRole('treegrid', { name: 'T' })).toBeTruthy();
    expect(screen.queryByText('a1')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Expand' }));
    expect(screen.getByText('a1')).toBeTruthy();
    expect(screen.getByText('a1').closest('[role="row"]')!.getAttribute('aria-level')).toBe('2');
    expect(screen.queryByText('a2x')).toBeNull();
  });
});

describe('saved views', () => {
  it('saves the applied filters, matches them as current, and applies one', async () => {
    const { useFilters, useSavedViews, filter, memoryFilterStore } = await import('../src/index.js');
    const { renderHook, act } = await import('@testing-library/react');
    localStorage.removeItem('pv-views:t');
    const store = memoryFilterStore();
    const { result } = renderHook(() => {
      const f = useFilters({ kind: filter.one<string>('all'), app: filter.many<string>() }, { store });
      return { f, v: useSavedViews(f, 't') };
    });
    act(() => result.current.f.set({ kind: 'error', app: ['crm'] }));
    expect(result.current.f.query).toBe('app=crm&kind=error');
    act(() => result.current.v.saveCurrent('CRM errors'));
    expect(result.current.v.current?.name).toBe('CRM errors');
    act(() => result.current.f.clear());
    expect(result.current.v.current).toBeNull();
    act(() => result.current.v.apply(result.current.v.views[0]!.id));
    expect(result.current.f.values).toEqual({ kind: 'error', app: ['crm'] });
    expect(JSON.parse(localStorage.getItem('pv-views:t')!)).toHaveLength(1);
  });
});
