import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActiveFilters, FilterSelect, filter, filterChips, memoryFilterStore, rangeValue, resolveRange, useFilters } from '../src/index.js';

const schema = () => ({ q: filter.text(), status: filter.one<'active' | 'lost'>('active'), app: filter.many<string>(), removed: filter.bool(), since: filter.range('last-7-days') });

describe('useFilters', () => {
  it('reads initial values and leaves them out of the query string', () => {
    const store = memoryFilterStore();
    const { result } = renderHook(() => useFilters(schema(), { store }));
    expect(result.current.values).toEqual({ q: '', status: 'active', app: [], removed: false, since: 'last-7-days' });
    expect(result.current.isFiltered).toBe(false);
    act(() => result.current.set({ status: 'lost', app: ['crm', 'id'], removed: true, q: 'x' }));
    expect(store.read()).toBe('q=x&status=lost&app=crm&app=id&removed=1');
    expect(result.current.count).toBe(4);
    expect(result.current.active.map((a) => `${a.key}:${a.value}`)).toEqual(['status:lost', 'app:crm', 'app:id', 'removed:true']);
  });

  it('removes one value of a many field, resets a field, and clears all', () => {
    const store = memoryFilterStore('app=crm&app=id&status=&since=');
    const { result } = renderHook(() => useFilters(schema(), { store }));
    expect(result.current.values.status).toBeNull();
    expect(result.current.values.since).toBeNull();
    act(() => result.current.remove('app', 'crm'));
    expect(result.current.values.app).toEqual(['id']);
    act(() => result.current.remove('status'));
    expect(result.current.values.status).toBe('active');
    act(() => result.current.clear());
    expect(store.read()).toBe('');
  });

  it('keeps other query parameters and supports a prefix', () => {
    const store = memoryFilterStore('page=2');
    const { result } = renderHook(() => useFilters({ status: filter.one<string>() }, { store, prefix: 'ev' }));
    act(() => result.current.set({ status: 'open' }));
    expect(store.read()).toBe('page=2&ev.status=open');
  });

  it('keeps every change made in one handler', () => {
    const store = memoryFilterStore();
    const { result } = renderHook(() => useFilters(schema(), { store }));
    act(() => {
      result.current.set({ status: 'lost' });
      result.current.set({ removed: true });
      result.current.remove('since');
    });
    expect(result.current.values).toMatchObject({ status: 'lost', removed: true, since: 'last-7-days' });
    act(() => {
      result.current.set({ app: ['crm', 'id'] });
      result.current.remove('app', 'crm');
      result.current.remove('app', 'id');
    });
    expect(result.current.values.app).toEqual([]);
    expect(result.current.values.status).toBe('lost');
  });

  it('keeps the same result object across renders when nothing changed', () => {
    const store = memoryFilterStore('status=lost');
    const { result, rerender } = renderHook(() => useFilters(schema(), { store }));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('turns ranges into dates and back', () => {
    expect(resolveRange('last-7-days', '2026-12-16')).toEqual({ start: '2026-12-10', end: '2026-12-16' });
    expect(resolveRange('2026-01-01..2026-01-31', '2026-12-16')).toEqual({ start: '2026-01-01', end: '2026-01-31' });
    expect(resolveRange(null, '2026-12-16')).toBeNull();
    expect(rangeValue({ start: '2026-12-10', end: '2026-12-16' }, '2026-12-16')).toBe('last-7-days');
    expect(rangeValue({ start: '2026-12-01', end: '2026-12-05' }, '2026-12-16')).toBe('2026-12-01..2026-12-05');
  });
});

describe('filter components', () => {
  it('FilterSelect picks several values', () => {
    let value: string[] = [];
    const { rerender } = render(<FilterSelect label="App" multiple options={[{ value: 'id', label: 'ID' }, { value: 'crm', label: 'CRM' }]} value={value} onChange={(v) => { value = v; }} />);
    fireEvent.click(screen.getByRole('button', { name: /App/ }));
    fireEvent.click(screen.getByRole('option', { name: 'CRM' }));
    expect(value).toEqual(['crm']);
    rerender(<FilterSelect label="App" multiple options={[{ value: 'id', label: 'ID' }, { value: 'crm', label: 'CRM' }]} value={value} onChange={(v) => { value = v; }} />);
    expect(screen.getByRole('button', { name: /App/ }).textContent).toContain('CRM');
  });

  it('ActiveFilters chips remove their value', () => {
    const store = memoryFilterStore('app=crm&app=id');
    const { result } = renderHook(() => useFilters({ app: filter.many<string>() }, { store }));
    render(<ActiveFilters chips={filterChips(result.current, { app: { label: 'App' } })} onClear={result.current.clear} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove filter App crm' }));
    expect(store.read()).toBe('app=id');
  });
});
