import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ChoiceChips, ColorWell, ControlRow, FloatingPanel, MenuItem, RailItem, RailShell, RailUserMenu, SidePanel, SidePanelLayout, Slider, SliderRow, SwatchPicker,
  type SidePanelMode,
} from '../src/index.js';

describe('Slider and SliderRow', () => {
  it('moves by range and by typing, clamped, with a percentage box', () => {
    const onChange = vi.fn();
    render(<Slider label="Scale" value={0.5} onChange={onChange} min={0} max={1} pct />);
    const range = screen.getByRole('slider', { name: 'Scale' });
    fireEvent.change(range, { target: { value: '0.25' } });
    expect(onChange).toHaveBeenLastCalledWith(0.25);
    const box = screen.getByRole('spinbutton', { name: 'Scale (%)' }) as HTMLInputElement;
    expect(box.value).toBe('50');
    fireEvent.change(box, { target: { value: '80' } });
    expect(onChange).toHaveBeenLastCalledWith(0.8);
    fireEvent.change(box, { target: { value: '400' } });
    expect(onChange).toHaveBeenLastCalledWith(1);
    onChange.mockClear();
    fireEvent.change(box, { target: { value: '' } });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('labels the range, and resets to the default once moved', async () => {
    function Demo() {
      const [v, setV] = useState(10);
      return <SliderRow label="Rotate" hint="Turns the picture" value={v} onChange={setV} min={-45} max={45} step={1} unit="°" def={0} />;
    }
    const { container } = render(<Demo />);
    const range = screen.getByRole('slider', { name: 'Rotate' });
    expect(range.getAttribute('aria-describedby')).toBeTruthy();
    expect(document.getElementById(range.getAttribute('aria-describedby')!)!.textContent).toBe('Turns the picture');
    expect(screen.getByRole('spinbutton', { name: 'Rotate (°)' })).toBeTruthy();
    expect(container.querySelector('[data-state="modified"]')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Reset Rotate' }));
    expect((range as HTMLInputElement).value).toBe('0');
    expect(screen.queryByRole('button', { name: 'Reset Rotate' })).toBeNull();
    expect(container.querySelector('[data-state="modified"]')).toBeNull();
  });

  it('ControlRow names its group', () => {
    render(<ControlRow label="Fit" hint="How it fills"><button type="button">x</button></ControlRow>);
    expect(screen.getByRole('group', { name: 'Fit' }).getAttribute('aria-describedby')).toBeTruthy();
  });
});

describe('ChoiceChips', () => {
  it('picks one and clears on a second click', async () => {
    function Demo({ clearable }: { clearable?: boolean }) {
      const [v, setV] = useState<'a' | 'b' | ''>('');
      return <ChoiceChips label="Fit" value={v} onChange={setV} clearable={clearable} options={[{ value: 'a', label: 'Cover' }, { value: 'b', label: 'Contain' }]} />;
    }
    const { unmount } = render(<Demo />);
    const cover = screen.getByRole('button', { name: 'Cover' });
    await userEvent.click(cover);
    expect(cover.getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(cover);
    expect(cover.getAttribute('aria-pressed')).toBe('false');
    unmount();
    render(<Demo clearable={false} />);
    const c2 = screen.getByRole('button', { name: 'Cover' });
    await userEvent.click(c2);
    await userEvent.click(c2);
    expect(c2.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('SwatchPicker and ColorWell', () => {
  it('picks swatches, none and a custom colour', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<SwatchPicker label="Background" value="ink" onChange={onChange}
      options={[{ value: 'ink', color: '#111111', label: 'Ink' }, { value: 'paper', color: '#eeeeee', label: 'Paper' }]} none={{ value: 'none', label: 'Transparent' }} />);
    expect(screen.getByRole('button', { name: 'Ink' }).getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: 'Paper' }));
    expect(onChange).toHaveBeenLastCalledWith('paper');
    await userEvent.click(screen.getByRole('button', { name: 'Transparent' }));
    expect(onChange).toHaveBeenLastCalledWith('none');
    const well = screen.getByLabelText('Another colour') as HTMLInputElement;
    fireEvent.change(well, { target: { value: '#ff0000' } });
    expect(onChange).toHaveBeenLastCalledWith('#ff0000');
    rerender(<SwatchPicker label="Background" value="#ff0000" onChange={onChange} options={[{ value: 'ink', color: '#111111', label: 'Ink' }]} />);
    expect(screen.getByLabelText('Another colour').closest('.pv-color-well')!.getAttribute('data-state')).toBe('on');
  });

  it('ColorWell reports input steps and the final pick', () => {
    const onPick = vi.fn();
    const onInput = vi.fn();
    const { rerender } = render(<ColorWell label="Tint" value="" onPick={onPick} onInput={onInput} />);
    const input = screen.getByLabelText('Tint') as HTMLInputElement;
    expect(input.closest('.pv-color-well-empty')).toBeTruthy();
    input.value = '#00ff00';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(onInput).toHaveBeenCalledWith('#00ff00');
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onPick).toHaveBeenCalledWith('#00ff00');
    rerender(<ColorWell label="Tint" value="#0000ff" onPick={onPick} />);
    expect(input.value).toBe('#0000ff');
  });
});

describe('SidePanel', () => {
  it('closes on Escape, switches mode on F, not while typing', async () => {
    const onClose = vi.fn();
    function Demo() {
      const [mode, setMode] = useState<SidePanelMode>('side');
      return (
        <SidePanelLayout panel={<SidePanel title="Beach day" mode={mode} onModeChange={setMode} onClose={onClose} footer={<button type="button">Render</button>}><input aria-label="Name" /></SidePanel>}>
          <p>Grid</p>
        </SidePanelLayout>
      );
    }
    const { container } = render(<Demo />);
    const panel = screen.getByRole('complementary', { name: 'Beach day' });
    expect(container.querySelector('.pv-side-panel-layout')!.getAttribute('data-panel')).toBe('side');
    await userEvent.keyboard('f');
    expect(panel.getAttribute('data-mode')).toBe('full');
    expect(container.querySelector('.pv-side-panel-layout')!.getAttribute('data-panel')).toBe('full');
    await userEvent.click(screen.getByRole('button', { name: 'Beside the page (F)' }));
    expect(panel.getAttribute('data-mode')).toBe('side');
    // Typing: F types, Escape leaves the field first.
    const name = screen.getByRole('textbox', { name: 'Name' });
    await userEvent.click(name);
    await userEvent.keyboard('f{Escape}');
    expect(panel.getAttribute('data-mode')).toBe('side');
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(name);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Close (Esc)' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('leaves the keys alone when asked, and the layout empty without a panel', async () => {
    const onClose = vi.fn();
    const { container } = render(<SidePanelLayout panel={null}><SidePanel title="T" onClose={onClose} keys={false}>x</SidePanel></SidePanelLayout>);
    await userEvent.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    expect(container.querySelector('.pv-side-panel-layout')!.hasAttribute('data-panel')).toBe(false);
    expect(screen.queryByRole('button', { name: /Full screen/ })).toBeNull();
  });
});

describe('FloatingPanel', () => {
  it('is a non-modal dialog that moves by its title and closes on Escape', async () => {
    const onClose = vi.fn();
    render(<FloatingPanel title="Adjust" onClose={onClose} width={300}><p>Body</p></FloatingPanel>);
    const dialog = screen.getByRole('dialog', { name: 'Adjust' });
    expect(dialog.getAttribute('aria-modal')).toBe('false');
    const head = dialog.querySelector('.pv-floating-panel-head')!;
    const left = parseFloat(dialog.style.left);
    fireEvent.pointerDown(head, { button: 0, clientX: left + 10, clientY: 50 });
    act(() => { window.dispatchEvent(new PointerEvent('pointermove', { clientX: left - 40, clientY: 90 })); });
    act(() => { window.dispatchEvent(new PointerEvent('pointerup')); });
    expect(parseFloat(dialog.style.left)).toBe(Math.max(80 - 300, left - 50));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});

describe('RailShell on phones', () => {
  const realMatch = window.matchMedia;
  afterEach(() => { window.matchMedia = realMatch; });
  const phone = () => {
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener: () => {}, removeEventListener: () => {} })) as unknown as typeof window.matchMedia;
  };
  const items = (n: number, activeAt = -1, badgeAt = -1) => (
    <>{Array.from({ length: n }, (_, i) => <RailItem key={i} href={`/p${i}`} icon={<svg />} active={i === activeAt} badge={i === badgeAt ? 3 : 0}>{`Place ${i}`}</RailItem>)}</>
  );

  it('shows the first places and puts the rest, the account and extras behind More', async () => {
    phone();
    render(
      <RailShell nav={items(8, 6, 7)} extras={<RailItem href="/settings" icon={<svg />} iconOnly>Settings</RailItem>}
        footer={<RailUserMenu initials="ML" name="Maya"><MenuItem>Sign out</MenuItem></RailUserMenu>}>
        <p>Page</p>
      </RailShell>,
    );
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav.querySelectorAll('a').length).toBe(4);
    const more = screen.getByRole('button', { name: 'More' });
    expect(more.className).toContain('pv-rail-item-current');
    expect(more.querySelector('.pv-rail-dot')).toBeTruthy();
    await userEvent.click(more);
    const sheet = screen.getByRole('dialog', { name: 'More' });
    expect(sheet.querySelectorAll('a').length).toBe(5);
    expect(screen.getByRole('button', { name: 'Account menu: ML' })).toBeTruthy();
    // Picking a place closes the sheet.
    await userEvent.click(screen.getByRole('link', { name: 'Place 5' }));
    expect(screen.queryByRole('dialog', { name: 'More' })).toBeNull();
  });

  it('fits one more place instead of an empty More', () => {
    phone();
    render(<RailShell nav={items(5)} barItems={4}><p>Page</p></RailShell>);
    expect(screen.getByRole('navigation').querySelectorAll('a').length).toBe(5);
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
  });
});
