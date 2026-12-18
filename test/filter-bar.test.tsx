import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AddFilter, FilterBar, FilterDateRange, FilterEmpty, FilterSearch, FilterSegment, FilterSelect, FilterToggle, FilterTokens, SavedViews,
  filter, localViewStore, memoryFilterStore, useFilters, useSavedViews, type ViewStore, type SavedView,
} from '../src/index.js';

afterEach(() => vi.useRealTimers());

const open = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));

describe('FilterBar', () => {
  it('shows More filters on demand and folds filters into one button with the count', () => {
    render(<FilterBar search={<input aria-label="q" />} more={<span>Extra</span>} actions={<button type="button">Export</button>} count={2} active={<p>chips</p>}>
      <span>Main</span>
    </FilterBar>);
    expect(screen.getByRole('search', { name: 'Filters' })).toBeTruthy();
    expect(screen.queryByText('Extra')).toBeNull();
    const more = screen.getByRole('button', { name: 'More filters' });
    fireEvent.click(more);
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Extra')).toBeTruthy();
    const fold = screen.getByRole('button', { name: 'Filters2' });
    expect(fold.className).toBe('pv-ftrig pv-set');
    fireEvent.click(fold);
    expect(fold.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('chips')).toBeTruthy();
  });

  it('is just a search row without filters', () => {
    const { container } = render(<FilterBar label="Find" search={<input aria-label="q" />} />);
    expect(container.querySelector('.pv-fbar-fold')).toBeNull();
    expect(container.querySelector('.pv-fbar-filters')).toBeNull();
  });
});

describe('FilterSearch', () => {
  it('waits before reporting typing and follows outside changes', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const { rerender } = render(<FilterSearch value="" onChange={onChange} delay={200} />);
    const box = screen.getByRole('searchbox', { name: 'Search' }) as HTMLInputElement;
    fireEvent.change(box, { target: { value: 'ac' } });
    fireEvent.change(box, { target: { value: 'acme' } });
    act(() => { vi.advanceTimersByTime(199); });
    expect(onChange).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onChange).toHaveBeenCalledExactlyOnceWith('acme');
    // The page applies it, then Clear all empties it from outside.
    rerender(<FilterSearch value="acme" onChange={onChange} delay={200} />);
    rerender(<FilterSearch value="" onChange={onChange} delay={200} />);
    expect(box.value).toBe('');
    act(() => { vi.advanceTimersByTime(500); });
    expect(onChange).toHaveBeenCalledOnce();
  });
});

describe('FilterSelect single', () => {
  function Host({ initial = null as 'a' | 'b' | null }) {
    const [v, setV] = useState<'a' | 'b' | null>(initial);
    return <FilterSelect label="Status" placeholder="Any" initial={initial} value={v} onChange={setV} options={[{ value: 'a', label: 'Active', count: 3 }, { value: 'b', label: 'Lost' }]} />;
  }

  it('picks one value, unpicks it, and clears', () => {
    render(<Host />);
    const trig = screen.getByRole('button', { name: /Status/ });
    expect(trig.textContent).toContain('Any');
    fireEvent.click(trig);
    fireEvent.click(screen.getByRole('option', { name: 'Active3' }));
    expect(trig.textContent).toContain('Active');
    expect(trig.className).toBe('pv-ftrig pv-set');
    fireEvent.click(trig);
    expect(screen.getByRole('option', { name: 'Active3' }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(trig.textContent).toContain('Any');
  });

  it('is not highlighted on its initial value', () => {
    render(<Host initial="a" />);
    expect(screen.getByRole('button', { name: /Status/ }).className).toBe('pv-ftrig');
  });

  it('searches long lists', () => {
    const options = Array.from({ length: 10 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }));
    render(<FilterSelect label="App" multiple value={['v1', 'v2']} onChange={() => {}} options={options} />);
    const trig = screen.getByRole('button', { name: /App/ });
    expect(trig.textContent).toContain('2 selected');
    fireEvent.click(trig);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search app' }), { target: { value: 'option 9' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Option 9']);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search app' }), { target: { value: 'zzz' } });
    expect(screen.getByText('No matches')).toBeTruthy();
  });
});

describe('FilterToggle and FilterSegment', () => {
  it('toggles and switches', () => {
    const onToggle = vi.fn();
    const onSeg = vi.fn();
    render(<>
      <FilterToggle label="Removed too" value={false} onChange={onToggle} />
      <FilterSegment label="State" value="all" onChange={onSeg} options={[{ value: 'all', label: 'All' }, { value: 'open', label: 'Open' }]} />
    </>);
    const t = screen.getByRole('button', { name: 'Removed too' });
    expect(t.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(t);
    expect(onToggle).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole('tab', { name: 'Open' }));
    expect(onSeg).toHaveBeenCalledWith('open');
  });
});

describe('FilterDateRange', () => {
  it('names a preset, a custom range and all time, and clears back to all time', () => {
    const onChange = vi.fn();
    const { rerender } = render(<FilterDateRange value="last-7-days" onChange={onChange} today="2026-12-16" initial={null} />);
    const trig = screen.getByRole('button', { name: /Date/ });
    expect(trig.textContent).toContain('Last 7 days');
    expect(trig.className).toBe('pv-ftrig pv-set');
    fireEvent.click(trig);
    fireEvent.click(screen.getByRole('button', { name: 'All time' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    rerender(<FilterDateRange value="2026-12-01..2026-12-05" onChange={onChange} today="2026-12-16" />);
    expect(trig.textContent).toMatch(/Dec 1\s*\S\s*5, 2026/);
    rerender(<FilterDateRange value={null} onChange={onChange} today="2026-12-16" />);
    expect(trig.textContent).toContain('All time');
    expect(trig.className).toBe('pv-ftrig');
    rerender(<FilterDateRange value={null} onChange={onChange} today="2026-12-16" allTime={false} />);
    expect(trig.textContent).toContain('Pick dates');
  });

  it('applies a preset from the calendar', () => {
    const onChange = vi.fn();
    render(<FilterDateRange value={null} onChange={onChange} today="2026-12-16" months={1} />);
    open(/Date/);
    fireEvent.click(screen.getByRole('option', { name: 'Last 30 days' }));
    expect(onChange).toHaveBeenCalledWith('last-30-days');
  });
});

describe('FilterTokens', () => {
  function Host() {
    const [v, setV] = useState<string[]>([]);
    return <FilterTokens label="Event" value={v} onChange={setV} suggestions={['signup', 'login', 'logout']} />;
  }

  it('adds typed values (comma-separated, no duplicates), suggestions, and removes', () => {
    render(<Host />);
    open(/Event/);
    const input = screen.getByRole('textbox', { name: 'Event' });
    fireEvent.change(input, { target: { value: 'purchase, refund, purchase' } });
    fireEvent.submit(input.closest('form')!);
    const trig = screen.getByRole('button', { name: /^Event/ });
    expect(trig.textContent).toContain('purchase +1');
    fireEvent.change(input, { target: { value: 'log' } });
    expect(screen.queryByRole('button', { name: 'signup' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'login' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove purchase' }));
    expect(screen.queryByRole('button', { name: 'Remove purchase' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Remove login' })).toBeTruthy();
  });
});

describe('AddFilter', () => {
  const fields = [
    { key: 'country', label: 'Country', options: Array.from({ length: 9 }, (_, i) => ({ value: `c${i}`, label: `Country ${i}`, count: i })) },
    { key: 'path', label: 'Path', placeholder: '/pricing' },
  ];

  it('picks a field, then an option', () => {
    const onAdd = vi.fn();
    render(<AddFilter fields={fields} onAdd={onAdd} />);
    open('Add filter');
    fireEvent.click(screen.getByRole('button', { name: 'Country' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search country' }), { target: { value: 'country 4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Country 44' }));
    expect(onAdd).toHaveBeenCalledWith('country', 'c4');
  });

  it('goes back, and takes a typed value', () => {
    const onAdd = vi.fn();
    render(<AddFilter fields={fields} onAdd={onAdd} />);
    open('Add filter');
    fireEvent.click(screen.getByRole('button', { name: 'Country' }));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search country' }), { target: { value: 'nothing' } });
    expect(screen.getByText('No matches')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to fields' }));
    fireEvent.click(screen.getByRole('button', { name: 'Path' }));
    const input = screen.getByRole('textbox', { name: 'Path' });
    fireEvent.change(input, { target: { value: '  /pricing ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onAdd).toHaveBeenCalledWith('path', '/pricing');
  });
});

describe('SavedViews', () => {
  function memoryViews(initial: SavedView[] = []): ViewStore {
    let v = initial;
    return { read: () => v, write: (next) => { v = next; } };
  }

  it('saves the current filters, applies and deletes a view', () => {
    const filters = memoryFilterStore('status=lost');
    const views = memoryViews();
    function Host() {
      const f = useFilters({ status: filter.one<string>() }, { store: filters });
      const sv = useSavedViews(f, { store: views });
      return <><SavedViews views={sv} /><button type="button" onClick={() => f.clear()}>Reset</button></>;
    }
    render(<Host />);
    open(/^Views/);
    expect(screen.getByText('No saved views yet.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save current filters…' }));
    const name = screen.getByRole('textbox', { name: 'View name' });
    expect((screen.getByRole('button', { name: 'Save view' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(name, { target: { value: 'Lost deals' } });
    fireEvent.submit(name.closest('form')!);
    expect(views.read().map((v) => v.name)).toEqual(['Lost deals']);
    expect(screen.getByRole('button', { name: /^Views/ }).textContent).toContain('Lost deals');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('button', { name: /^Views/ }).textContent).not.toContain('Lost deals');
    open(/^Views/);
    fireEvent.click(screen.getByRole('button', { name: 'Lost deals' }));
    expect(filters.read()).toBe('status=lost');

    open(/^Views/);
    fireEvent.click(screen.getByRole('button', { name: /Delete “Lost deals”/ }));
    expect(views.read()).toEqual([]);
  });

  it('keeps views in localStorage under a key', () => {
    localStorage.clear();
    const store = memoryFilterStore('status=open');
    const { result } = renderHook(() => useSavedViews(useFilters({ status: filter.one<string>() }, { store }), 'audit'));
    act(() => result.current.saveCurrent('Open'));
    expect(JSON.parse(localStorage.getItem('pv-views:audit')!)[0].name).toBe('Open');
  });

  it('ignores a corrupted or hand-edited localStorage entry', () => {
    localStorage.setItem('pv-views:bad', '{not json');
    expect(localViewStore('bad').read()).toEqual([]);
    localStorage.setItem('pv-views:odd', JSON.stringify([{ id: 'a', name: 'Ok', query: 'x=1' }, { id: 1 }, null, 'v']));
    expect(localViewStore('odd').read()).toEqual([{ id: 'a', name: 'Ok', query: 'x=1' }]);
    localStorage.setItem('pv-views:obj', JSON.stringify({ id: 'a' }));
    expect(localViewStore('obj').read()).toEqual([]);
  });
});

describe('FilterEmpty', () => {
  it('offers to clear filters', () => {
    const onClear = vi.fn();
    render(<FilterEmpty onClear={onClear} />);
    expect(screen.getByText('Nothing matches these filters')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});
