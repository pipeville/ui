import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Popover, TOKENS, ThemeScope, UIProvider, csvCell, defineTheme, downloadCsv, toCsv, isDarkAt, modKey, readToken, useAction, useHotkey, useNow, usePopover, useSearch } from '../src/index.js';

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('useHotkey', () => {
  it('fires a plain key outside fields, and not with a modifier or while typing', () => {
    const fn = vi.fn();
    renderHook(() => useHotkey('n', fn));
    fireEvent.keyDown(window, { key: 'N' });
    expect(fn).toHaveBeenCalledOnce();
    fireEvent.keyDown(window, { key: 'n', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'x' });
    const input = document.body.appendChild(document.createElement('input'));
    fireEvent.keyDown(input, { key: 'n' });
    input.remove();
    expect(fn).toHaveBeenCalledOnce();
  });

  it('with mod needs ⌘ or Ctrl and works inside fields; enabled=false turns it off', () => {
    const fn = vi.fn();
    const { rerender } = renderHook(({ enabled }) => useHotkey('k', fn, { mod: true, enabled }), { initialProps: { enabled: true } });
    fireEvent.keyDown(window, { key: 'k' });
    expect(fn).not.toHaveBeenCalled();
    const input = document.body.appendChild(document.createElement('input'));
    fireEvent.keyDown(input, { key: 'k', metaKey: true });
    input.remove();
    expect(fn).toHaveBeenCalledOnce();
    rerender({ enabled: false });
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(fn).toHaveBeenCalledOnce();
  });

  it('modKey names the platform modifier', () => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
    expect(modKey()).toBe('⌘');
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32');
    expect(modKey()).toBe('Ctrl');
  });
});

describe('useNow', () => {
  it('re-reads the clock on its interval', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    const { result } = renderHook(() => useNow(1000));
    expect(result.current).toBe(1_000_000);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current).toBe(1_001_000);
  });
});

describe('usePopover', () => {
  function Host() {
    const p = usePopover();
    return <>
      <div ref={p.anchor}>
        <button type="button" onClick={() => p.setOpen((o) => !o)}>Open</button>
        <Popover open={p.open} label="Panel"><button type="button">Inside</button></Popover>
      </div>
      <button type="button">Outside</button>
    </>;
  }
  const panel = () => screen.queryByRole('dialog', { name: 'Panel' });

  it('the Popover closes itself through it: outside press and Escape, not a press inside or on the trigger', async () => {
    render(<Host />);
    fireEvent.click(screen.getByText('Open'));
    await waitFor(() => expect(panel()).toBeTruthy());
    const user = userEvent.setup();
    await user.click(screen.getByText('Inside'));
    expect(panel()).toBeTruthy();
    await user.click(screen.getByText('Outside'));
    await waitFor(() => expect(panel()).toBeNull());
    fireEvent.click(screen.getByText('Open'));
    await waitFor(() => expect(panel()).toBeTruthy());
    fireEvent.keyDown(screen.getByText('Inside'), { key: 'Escape' });
    await waitFor(() => expect(panel()).toBeNull());
    // The trigger toggles: pressing it while open closes it once (no outside-press close + reopen).
    fireEvent.click(screen.getByText('Open'));
    await waitFor(() => expect(panel()).toBeTruthy());
    await user.click(screen.getByText('Open'));
    await waitFor(() => expect(panel()).toBeNull());
    await user.click(screen.getByText('Open'));
    await waitFor(() => expect(panel()).toBeTruthy());
  });

  it('Popover onOpenChange works without usePopover', async () => {
    const onOpenChange = vi.fn();
    render(<div><Popover open onOpenChange={onOpenChange} label="Panel"><button type="button">Inside</button></Popover></div>);
    await waitFor(() => expect(panel()).toBeTruthy());
    fireEvent.keyDown(screen.getByText('Inside'), { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('useAction', () => {
  const wrapper = ({ children }: { children: ReactNode }) => <UIProvider errorMessage={(e) => `Nope: ${(e as Error).message}`}>{children}</UIProvider>;

  it('tracks busy, returns the result and toasts success', async () => {
    let resolve!: (v: number) => void;
    const fn = vi.fn((_id: string) => new Promise<number>((r) => { resolve = r; }));
    const { result } = renderHook(() => useAction(fn, { success: (n, id) => `Saved ${id} (${n})` }), { wrapper });
    let out: Promise<number | undefined>;
    act(() => { out = result.current.run('a1'); });
    expect(result.current.busy).toBe(true);
    await act(async () => { resolve(7); await out; });
    expect(await out!).toBe(7);
    expect(result.current.busy).toBe(false);
    expect(result.current.error).toBeNull();
    expect(screen.getAllByText('Saved a1 (7)').length).toBeGreaterThan(0);
  });

  it('keeps the error, toasts it when asked, and resets', async () => {
    const boom = new Error('boom');
    const { result } = renderHook(() => useAction(async () => { throw boom; }, { error: true }), { wrapper });
    let out: unknown;
    await act(async () => { out = await result.current.run(); });
    expect(out).toBeUndefined();
    expect(result.current.error).toBe(boom);
    expect(screen.getAllByText('Nope: boom').length).toBeGreaterThan(0);
    act(() => result.current.reset());
    expect(result.current.error).toBeNull();
  });

  it('uses a fixed error text, and stays quiet without feedback', async () => {
    const { result } = renderHook(() => ({
      fixed: useAction(async () => { throw new Error('x'); }, { error: 'Could not save' }),
      quiet: useAction(async () => { throw new Error('quiet-one'); }),
    }), { wrapper });
    await act(async () => { await result.current.fixed.run(); await result.current.quiet.run(); });
    expect(screen.getAllByText('Could not save').length).toBeGreaterThan(0);
    expect(screen.queryByText(/quiet-one/)).toBeNull();
    expect((result.current.quiet.error as Error).message).toBe('quiet-one');
  });
});

describe('useSearch', () => {
  it('filters on any field, case-insensitively', () => {
    const items = [{ n: 'Acme', e: 'ops@acme.io' }, { n: 'Globex', e: null }];
    const { result } = renderHook(() => useSearch(items, (i) => [i.n, i.e]));
    expect(result.current.results).toEqual(items);
    expect(result.current.active).toBe(false);
    act(() => result.current.setQuery('  ACME '));
    expect(result.current.results.map((i) => i.n)).toEqual(['Acme']);
    expect(result.current.term).toBe('acme');
    act(() => result.current.setQuery('ops@'));
    expect(result.current.results.length).toBe(1);
    expect(result.current.active).toBe(true);
  });

  it('returns the same array while the items and the query stay the same', () => {
    const items = [{ n: 'Acme' }, { n: 'Globex' }];
    const { result, rerender } = renderHook(() => useSearch(items, (i) => [i.n]));
    const all = result.current.results;
    rerender();
    expect(result.current.results).toBe(all);
    act(() => result.current.setQuery('glo'));
    const some = result.current.results;
    rerender();
    expect(result.current.results).toBe(some);
  });
});

describe('csvCell and toCsv', () => {
  it('keeps spreadsheet formulas from running and quotes carriage returns', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('+1')).toBe("'+1");
    expect(csvCell('-cmd')).toBe("'-cmd");
    expect(csvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(csvCell(-3)).toBe('-3');
    expect(csvCell('a\rb')).toBe('"a\rb"');
    expect(csvCell(false)).toBe('false');
    expect(toCsv([['a', 1], [null, undefined]])).toBe('a,1\n,');
  });
});

describe('downloadCsv', () => {
  it('quotes values that need it and clicks a download link', async () => {
    vi.useFakeTimers();
    let blob: Blob | undefined;
    URL.createObjectURL = vi.fn((b: Blob) => { blob = b; return 'blob:x'; });
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    downloadCsv('out.csv', [['name', 'note'], ['Acme, Inc', 'say "hi"'], [null, 3]]);
    expect(click).toHaveBeenCalledOnce();
    expect(await blob!.text()).toBe('name,note\n"Acme, Inc","say ""hi"""\n,3');
    vi.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x');
  });
});

describe('readToken and isDarkAt', () => {
  it('resolves var() chains and fallbacks on an element', () => {
    const el = document.body.appendChild(document.createElement('div'));
    el.style.setProperty('--brand', 'var(--brand-base, red)');
    el.style.setProperty('--other', 'var(--missing, var(--brand))');
    expect(readToken('--brand', el)).toBe('red');
    expect(readToken('--other', el)).toBe('red');
    el.style.setProperty('--brand-base', '#123456');
    expect(readToken('--brand', el)).toBe('#123456');
    expect(readToken('--not-a-token', el)).toBe('');
    el.remove();
  });

  it('falls back to a token’s documented default when nothing declares it', () => {
    const el = document.body.appendChild(document.createElement('div'));
    const info = TOKENS.find((t) => (t as { fallback?: string }).fallback && !(t as { fallback?: string }).fallback!.includes('var('))! as { name: string; fallback: string };
    expect(readToken(info.name, el)).toBe(info.fallback);
    el.remove();
  });

  it('isDarkAt reads light-dark() through a probe', () => {
    const real = window.getComputedStyle;
    vi.spyOn(window, 'getComputedStyle').mockImplementation((e) => {
      const cs = real(e);
      return (e as HTMLElement).hidden ? ({ ...cs, color: 'rgb(255, 255, 255)' } as CSSStyleDeclaration) : cs;
    });
    expect(isDarkAt()).toBe(true);
    expect(document.documentElement.querySelector('span[hidden]')).toBeNull();
  });

  it('ThemeScope with a scheme pins data-theme and portals into its element', () => {
    const theme = defineTheme({ tokens: { '--accent': '#ff0000' } });
    render(<ThemeScope theme={theme} scheme="dark" className="preview" data-testid="scope">x</ThemeScope>);
    const scope = screen.getByTestId('scope');
    expect(scope.getAttribute('data-theme')).toBe('dark');
    expect(scope.className).toBe('pv-theme-scope preview');
    expect(scope.style.getPropertyValue('--accent')).toBe('#ff0000');
  });
});

describe('font check', () => {
  it('warns once in dev when a theme names a font the page has not loaded', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fonts = Object.assign([{ family: 'Inter Variable', status: 'loaded' }], { ready: Promise.resolve() });
    Object.defineProperty(document, 'fonts', { value: fonts, configurable: true });
    const theme = defineTheme({ tokens: { '--font-sans': '"Nope Sans", sans-serif', '--font-mono': "'Inter Variable', monospace" } });
    render(<UIProvider theme={theme}><ThemeScope theme={theme}>x</ThemeScope></UIProvider>);
    await waitFor(() => expect(warn).toHaveBeenCalledOnce());
    expect(warn.mock.calls[0][0]).toContain('"Nope Sans"');
    // @ts-expect-error cleanup of the test double
    delete document.fonts;
  });
});
