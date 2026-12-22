import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  AddFilter, CommandPalette, FilterSelect, FilterTokens, IconButton, RailShell, TOKENS, UIProvider, datePresets, defineTheme, filterRangePresets, rangePresets, readToken, useAction, useSearch,
} from '../src/index.js';
import { longDate, monthTitle } from '../src/dates.js';
import { pl } from '../src/locales.js';
import { presetLabel } from '../src/messages.js';

describe('IconButton as a link', () => {
  it('passes its props, handlers and ref to the <a>', () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(<IconButton label="Open" href="/a" ref={ref} onClick={onClick} data-row="1" aria-describedby="d">›</IconButton>);
    const link = screen.getByRole('link', { name: 'Open' });
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
    expect(ref.current).toBe(link);
    expect(link.dataset.row).toBe('1');
    expect(link.getAttribute('aria-describedby')).toBe('d');
  });

  it('is a disabled button while disabled', () => {
    render(<IconButton label="Open" href="/a" disabled>›</IconButton>);
    expect(screen.queryByRole('link')).toBeNull();
    expect((screen.getByRole('button', { name: 'Open' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('tokens read by components', () => {
  it.each(['--chart-grid', '--chart-axis', '--chart-dot-ring', '--chart-band', '--chart-crosshair', '--series-other'] as const)('%s is in the reference, themeable and readable', (name) => {
    expect(TOKENS.some((t) => t.name === name)).toBe(true);
    expect(defineTheme({ tokens: { [name]: 'red' } }).vars[name]).toBe('red');
  });

  it('readToken follows their default', () => {
    document.documentElement.style.setProperty('--divider', 'rebeccapurple');
    expect(readToken('--chart-grid')).toBe('rebeccapurple');
    document.documentElement.style.removeProperty('--divider');
  });
});

describe('search without accents, everywhere', () => {
  const cities = [{ value: 'a', label: 'Łódź' }, { value: 'b', label: 'Kraków' }];
  const none = () => {};

  it('useSearch: any word order, across fields', () => {
    const items = [{ name: 'Zażółć Gęślą', city: 'Łódź' }, { name: 'Ada', city: 'Kraków' }];
    const { result } = renderHook(() => useSearch(items, (i) => [i.name, i.city, null], 'lodz zazolc'));
    expect(result.current.results).toEqual([items[0]]);
    act(() => result.current.setQuery('  '));
    expect(result.current).toMatchObject({ active: false, results: items });
  });

  it('FilterSelect', () => {
    render(<FilterSelect label="City" searchable options={cities} value={null} onChange={none} />);
    fireEvent.click(screen.getByRole('button', { name: /City/ }));
    fireEvent.change(screen.getByPlaceholderText('Search'), { target: { value: 'lodz' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Łódź']);
  });

  it('FilterTokens', () => {
    render(<FilterTokens label="City" value={[]} onChange={none} suggestions={['Łódź', 'Kraków']} />);
    fireEvent.click(screen.getByRole('button', { name: /City/ }));
    fireEvent.change(screen.getByRole('textbox', { name: 'City' }), { target: { value: 'krakow' } });
    expect(screen.getByRole('button', { name: 'Kraków' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Łódź' })).toBeNull();
  });

  it('AddFilter', () => {
    const more = Array.from({ length: 8 }, (_, i) => ({ value: `m${i}`, label: `Town ${i}` })); // over 8 options get a search box
    render(<AddFilter fields={[{ key: 'city', label: 'City', options: [...cities, ...more] }]} onAdd={none} />);
    fireEvent.click(screen.getByRole('button', { name: /Add filter/ }));
    fireEvent.click(screen.getByRole('button', { name: 'City' }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'lodz' } });
    expect(screen.getByText('Łódź')).toBeTruthy();
    expect(screen.queryByText('Kraków')).toBeNull();
  });

  it('CommandPalette', () => {
    render(<CommandPalette onClose={none} items={cities.map((c) => ({ label: c.label, href: `/${c.value}` }))} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'lodz' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Łódź']);
  });
});

it('useAction stays busy until every run is done', async () => {
  const done: (() => void)[] = [];
  const { result } = renderHook(() => useAction(() => new Promise<void>((r) => { done.push(r); })), { wrapper: ({ children }) => <UIProvider>{children}</UIProvider> });
  act(() => { void result.current.run(); void result.current.run(); });
  expect(result.current.busy).toBe(true);
  await act(async () => done[0]!());
  expect(result.current.busy).toBe(true);
  await act(async () => done[1]!());
  expect(result.current.busy).toBe(false);
});

it('RailShell starts with a skip link to its main area', () => {
  render(<RailShell nav={<a href="/a">A</a>}>Page</RailShell>);
  const skip = screen.getByRole('link', { name: 'Skip to content' });
  expect(document.querySelector('a, button')).toBe(skip);
  fireEvent.click(skip);
  expect(document.activeElement).toBe(screen.getByRole('main'));
});

describe('date shortcuts', () => {
  it('keep their ids: saved links and views hold them', () => {
    expect(filterRangePresets.map((p) => p.id)).toEqual(['today', 'yesterday', 'last-7-days', 'last-30-days', 'last-90-days', 'this-month', 'last-month', 'this-year']);
  });

  it('all have a translation, found by their label', () => {
    const polish = { ...pl } as Parameters<typeof presetLabel>[1];
    for (const { label } of [...rangePresets, ...datePresets]) expect(presetLabel(label, polish), label).not.toBe(label);
  });
});

it('date names reuse their Intl formatter', () => {
  const make = vi.spyOn(Intl, 'DateTimeFormat');
  for (let d = 10; d < 30; d++) longDate(`2026-12-${d}`, 'fr');
  monthTitle('2026-12-01', 'fr');
  expect(make.mock.calls.length).toBeLessThanOrEqual(2);
  make.mockRestore();
});
