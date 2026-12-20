import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Button, MenuItem, RailItem, RailShell, RailUserMenu, SelectionBar, Tile, TileGrid, TileMosaic, TileSizeSwitch, useGridSelection, useTileSize, type GridSelection,
} from '../src/index.js';
import { DragArea, DropZone, reorder, useDropTarget, useTileDrag } from '../src/dnd.js';

describe('RailShell and RailItem', () => {
  it('renders the rail as a named nav with captioned items', () => {
    render(
      <RailShell brand={<span>Mark</span>} label="Studio" top={<span>Brand picker</span>}
        nav={<>
          <RailItem href="/" icon={<svg />} active>Workshop</RailItem>
          <RailItem href="/queue" icon={<svg />} badge={12} badgeLabel={(n) => `${n} rendering`}>Queue</RailItem>
          <RailItem href="/trash" icon={<svg />} badge={0}>Trash</RailItem>
        </>}
        extras={<RailItem href="/settings" icon={<svg />} iconOnly>Settings</RailItem>}
        footer={<RailUserMenu initials="ML" name="Maya"><MenuItem>Sign out</MenuItem></RailUserMenu>}>
        <p>Page</p>
      </RailShell>,
    );
    const nav = screen.getByRole('navigation', { name: 'Studio' });
    expect(nav.textContent).toContain('Brand picker');
    expect(screen.getByRole('link', { name: 'Workshop' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: /^Queue\s*, 12 rendering$/ })).toBeTruthy();
    expect(screen.getByText('12').getAttribute('aria-hidden')).toBe('true');
    // A zero count shows no badge.
    expect(screen.getByRole('link', { name: 'Trash' }).querySelector('.pv-rail-badge')).toBeNull();
    // Icon-only: the caption is for screen readers only.
    expect(screen.getByRole('link', { name: 'Settings' }).querySelector('.pv-rail-caption-hidden')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Account menu: ML' })).toBeTruthy();
    expect(screen.getByRole('main').textContent).toBe('Page');
  });

  it('caps big counts, renders buttons and inert items', () => {
    const onClick = vi.fn();
    render(<>
      <RailItem icon={<svg />} badge={4200} onClick={onClick} active>Inbox</RailItem>
      <RailItem href="/later" icon={<svg />} disabled>Later</RailItem>
    </>);
    expect(screen.getByText('999+')).toBeTruthy();
    const btn = screen.getByRole('button', { name: /Inbox/ });
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalled();
    const later = screen.getByText('Later').closest('.pv-rail-item')!;
    expect(later.tagName).toBe('SPAN');
    expect(later.getAttribute('aria-disabled')).toBe('true');
  });
});

const IDS = ['a', 'b', 'c', 'd'];

function Grid({ ids = IDS, onSel, menu }: { ids?: string[]; onSel?: (s: GridSelection) => void; menu?: boolean }) {
  const sel = useGridSelection(ids);
  onSel?.(sel);
  return (
    <>
      <TileGrid label="Sets" selection={sel}>
        {ids.map((id) => <Tile key={id} id={id} title={`Set ${id}`} href={`#${id}`} media={<img src="" alt="" />} meta="6 images" menu={menu && <button type="button">More {id}</button>} />)}
      </TileGrid>
      <SelectionBar selection={sel}><Button size="xs">Trash</Button></SelectionBar>
    </>
  );
}

describe('TileGrid and Tile', () => {
  beforeEach(() => localStorage.clear());

  it('is a named list of tiles whose name opens them', () => {
    render(<TileGrid label="Sets" size="l"><Tile title="Beach" href="#beach" meta="6 images" badges={<span>Live</span>} status={<span>Rendering</span>} /></TileGrid>);
    const list = screen.getByRole('list', { name: 'Sets' });
    expect(list.getAttribute('data-size')).toBe('l');
    expect(screen.getByRole('listitem').textContent).toContain('6 images');
    expect(screen.getByRole('link', { name: 'Beach' }).getAttribute('href')).toBe('#beach');
    expect(screen.getByText('Rendering').closest('[data-part="status"]')).toBeTruthy();
    // No selection: no checks.
    expect(screen.queryByRole('button', { name: /Select/ })).toBeNull();
  });

  it('renders a button tile and the selected look without a selection', () => {
    const onClick = vi.fn();
    render(<TileGrid><Tile title="Folder" onClick={onClick} selected /></TileGrid>);
    fireEvent.click(screen.getByRole('button', { name: 'Folder' }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('listitem').getAttribute('data-state')).toBe('selected');
  });

  it('selects with the check, Ctrl-click and Shift-click, and then clicks toggle', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    expect(sel.ids).toEqual(['a']);
    expect(screen.getByRole('button', { name: 'Select Set a' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('list').hasAttribute('data-selecting')).toBe(true);
    // Shift-click: a range from the last toggled tile.
    fireEvent.click(screen.getByRole('link', { name: 'Set c' }), { shiftKey: true });
    expect(sel.ids).toEqual(['a', 'b', 'c']);
    // While selecting, a plain click toggles instead of opening.
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    act(() => { screen.getByRole('link', { name: 'Set b' }).dispatchEvent(click); });
    expect(click.defaultPrevented).toBe(true);
    expect(sel.ids).toEqual(['a', 'c']);
    expect(screen.getByRole('region', { name: 'Selection' }).textContent).toContain('2 selected');
  });

  it('opens a tile with a plain click when nothing is selected, toggles with Ctrl', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    const plain = new MouseEvent('click', { bubbles: true, cancelable: true });
    act(() => { screen.getByRole('link', { name: 'Set d' }).dispatchEvent(plain); });
    expect(plain.defaultPrevented).toBe(false);
    fireEvent.click(screen.getByRole('link', { name: 'Set d' }), { ctrlKey: true });
    expect(sel.ids).toEqual(['d']);
  });

  it('selects all with the keyboard, clears with Escape and with the bar', async () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    expect(screen.queryByRole('region', { name: 'Selection' })).toBeNull();
    fireEvent.keyDown(window, { key: 'a', ctrlKey: true, metaKey: true });
    expect(sel.count).toBe(4);
    expect(sel.allSelected).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(sel.count).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Select Set b' }));
    await userEvent.click(screen.getByRole('button', { name: /Select all/ }));
    expect(sel.count).toBe(4);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(sel.count).toBe(0);
  });

  it('leaves the keyboard alone while typing in a field', () => {
    let sel!: GridSelection;
    render(<><input aria-label="Search" /><Grid onSel={(s) => { sel = s; }} /></>);
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'a', ctrlKey: true, metaKey: true });
    expect(sel.count).toBe(0);
  });

  it('drops tiles that leave the view from the selection', () => {
    let sel!: GridSelection;
    const { rerender } = render(<Grid onSel={(s) => { sel = s; }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    fireEvent.click(screen.getByRole('button', { name: 'Select Set b' }));
    rerender(<Grid ids={['b', 'c']} onSel={(s) => { sel = s; }} />);
    expect(sel.ids).toEqual(['b']);
  });

  it('hides tile menus while selecting', () => {
    render(<Grid menu />);
    expect(screen.getByRole('button', { name: 'More a' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    expect(screen.queryByRole('button', { name: 'More a' })).toBeNull();
  });

  it('selects with a dragged box and clears with a click on empty space', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    const grid = screen.getByRole('list');
    const tiles = screen.getAllByRole('listitem');
    // jsdom has no layout: place the grid and the tiles by hand.
    grid.getBoundingClientRect = () => new DOMRect(0, 0, 400, 100);
    tiles.forEach((t, i) => { t.getBoundingClientRect = () => new DOMRect(i * 100, 0, 90, 90); });
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(grid, { button: 0, clientX: 5, clientY: 95, pointerId: 1, pointerType: 'mouse' });
      fireEvent.pointerMove(window, { clientX: 150, clientY: 10, buttons: 1, pointerId: 1 });
      act(() => { vi.advanceTimersByTime(50); });
      expect(grid.querySelector('.pv-marquee')).toBeTruthy();
      fireEvent.pointerMove(window, { clientX: 160, clientY: 10, buttons: 1, pointerId: 1 });
      fireEvent.pointerUp(window, { pointerId: 1 });
    } finally {
      vi.useRealTimers();
    }
    expect(sel.ids).toEqual(['a', 'b']);
    expect(grid.querySelector('.pv-marquee')).toBeNull();
    // A click on the grid's empty space (not on a tile) clears.
    fireEvent.pointerDown(grid, { button: 0, clientX: 395, clientY: 95, pointerId: 2, pointerType: 'mouse' });
    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(sel.count).toBe(0);
  });

  it('shows four cells in a mosaic', () => {
    const { container } = render(<TileMosaic images={['a.png', null, 'c.png']} />);
    expect(container.querySelectorAll('img')).toHaveLength(2);
    expect(container.querySelectorAll('[data-part="empty"]')).toHaveLength(2);
  });

  it('remembers the tile size', async () => {
    function Sizes() {
      const [size, setSize] = useTileSize('test-size');
      return <><TileSizeSwitch value={size} onChange={setSize} /><output>{size}</output></>;
    }
    const { unmount } = render(<Sizes />);
    expect(screen.getByRole('status').textContent).toBe('m');
    await userEvent.click(screen.getByRole('radio', { name: 'Large' }));
    expect(localStorage.getItem('test-size')).toBe('l');
    unmount();
    render(<Sizes />);
    expect(screen.getByRole('status').textContent).toBe('l');
  });
});

describe('reorder', () => {
  it('moves one tile forward and back', () => {
    expect(reorder(['a', 'b', 'c', 'd'], ['a'], 'c')).toEqual(['b', 'c', 'a', 'd']);
    expect(reorder(['a', 'b', 'c', 'd'], ['d'], 'b')).toEqual(['a', 'd', 'b', 'c']);
  });
  it('moves several tiles together, in their order', () => {
    expect(reorder(['a', 'b', 'c', 'd', 'e'], ['a', 'c'], 'd')).toEqual(['b', 'd', 'a', 'c', 'e']);
  });
  it('returns null when nothing changes', () => {
    expect(reorder(['a', 'b'], ['a'], 'a')).toBeNull();
    expect(reorder(['a', 'b'], ['x'], 'a')).toBeNull();
  });
});

describe('Dragging tiles', () => {
  function Draggable({ onReorder }: { onReorder?: (ids: string[]) => void }) {
    const [ids] = useState(['a', 'b', 'c']);
    const sel = useGridSelection(ids);
    const drag = useTileDrag({ ids, type: 'set', selection: sel, onReorder, label: (id) => `Set ${id}` });
    return (
      <DragArea>
        <DropZone id="archive" label="Archive" onDrop={() => {}}>Archive</DropZone>
        <Target />
        <TileGrid label="Sets" selection={sel} drag={drag}>
          {ids.map((id) => <Tile key={id} id={id} title={`Set ${id}`} href={`#${id}`} />)}
        </TileGrid>
      </DragArea>
    );
  }
  function Target() {
    const drop = useDropTarget({ id: 'trash', label: 'Trash', accepts: (p) => p.type === 'set', onDrop: () => {} });
    return <RailItem {...drop} href="#trash" icon={<svg />}>Trash</RailItem>;
  }

  it('makes tiles movable and lifts one with the keyboard', async () => {
    const onReorder = vi.fn();
    render(<Draggable onReorder={onReorder} />);
    const tile = screen.getByRole('listitem', { name: 'Set a' });
    expect(tile.getAttribute('aria-roledescription')).toBe('Movable tile');
    expect(tile.getAttribute('tabindex')).toBe('0');
    expect(screen.getByText('Archive').closest('[data-pv="drop-zone"]')).toBeTruthy();
    // jsdom has no layout, so a keyboard drop can't land anywhere; this checks lifting and cancelling.
    tile.focus();
    await act(async () => { await userEvent.keyboard(' '); });
    // While a set is held, the targets that take it say so.
    expect(screen.getByRole('link', { name: 'Trash' }).getAttribute('data-drop')).toBe('ready');
    await act(async () => { await userEvent.keyboard('{Escape}'); });
    expect(screen.getByRole('link', { name: 'Trash' }).hasAttribute('data-drop')).toBe(false);
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('carries the other selected tiles out of the grid and into the stack under the pointer', async () => {
    const { container } = render(<Draggable onReorder={() => {}} />);
    const a = screen.getByRole('listitem', { name: 'Set a' });
    const c = screen.getByRole('listitem', { name: 'Set c' });
    await userEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    await userEvent.click(screen.getByRole('button', { name: 'Select Set c' }));
    a.focus();
    await act(async () => { await userEvent.keyboard(' '); });
    expect(a.getAttribute('data-state')).toBe('placeholder');
    expect(c.getAttribute('data-state')).toBe('carried');
    expect(screen.getByRole('listitem', { name: 'Set b' }).getAttribute('data-state')).toBeNull();
    const stack = container.ownerDocument.querySelector('[data-part="drag-overlay"]')!;
    expect(stack.getAttribute('data-count')).toBe('2');
    expect(stack.querySelector('.pv-tile-stack-under')!.textContent).toContain('Set c');
    expect(stack.querySelector('.pv-tile-stack-count')!.textContent).toBe('2');
    await act(async () => { await userEvent.keyboard('{Escape}'); });
    expect(c.getAttribute('data-state')).toBe('selected');
  });

  it('works without a DragArea around the grid', () => {
    function Alone() {
      const ids = ['a', 'b'];
      const drag = useTileDrag({ ids, onReorder: () => {} });
      return <TileGrid label="Alone" drag={drag}>{ids.map((id) => <Tile key={id} id={id} title={id} />)}</TileGrid>;
    }
    render(<Alone />);
    expect(screen.getByRole('listitem', { name: 'a' }).getAttribute('aria-roledescription')).toBe('Movable tile');
  });
});

describe('Selection box details', () => {
  const place = () => {
    const grid = screen.getByRole('list');
    grid.getBoundingClientRect = () => new DOMRect(0, 0, 400, 100);
    screen.getAllByRole('listitem').forEach((t, i) => { t.getBoundingClientRect = () => new DOMRect(i * 100, 0, 90, 90); });
    return grid;
  };
  const box = (grid: HTMLElement, from: [number, number], to: [number, number], mods: { shiftKey?: boolean; ctrlKey?: boolean } = {}, end: 'up' | 'escape' | 'blur' = 'up') => {
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(grid, { button: 0, clientX: from[0], clientY: from[1], pointerId: 7, pointerType: 'mouse', ...mods });
      fireEvent.pointerMove(window, { clientX: to[0], clientY: to[1], buttons: 1, pointerId: 7 });
      fireEvent.pointerMove(window, { clientX: to[0] + 1, clientY: to[1], buttons: 1, pointerId: 7 });
      act(() => { vi.advanceTimersByTime(50); });
      if (end === 'escape') fireEvent.keyDown(window, { key: 'Escape' });
      else if (end === 'blur') fireEvent.blur(window);
      else fireEvent.pointerUp(window, { pointerId: 7 });
    } finally {
      vi.useRealTimers();
    }
  };

  it('adds with Shift and flips with Ctrl', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    const grid = place();
    fireEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    box(grid, [395, 95], [250, 10], { shiftKey: true }); // over c and d, keeping a
    expect(sel.ids).toEqual(['a', 'c', 'd']);
    box(grid, [5, 95], [150, 10], { ctrlKey: true }); // over a and b: a goes, b comes
    expect(sel.ids).toEqual(['b', 'c', 'd']);
  });

  it('cancels with Escape or when the window loses focus, and swallows the click that ends a box', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    const grid = place();
    box(grid, [5, 95], [150, 10], {}, 'escape');
    expect(sel.count).toBe(0);
    box(grid, [5, 95], [150, 10], {}, 'blur');
    expect(sel.count).toBe(0);
    box(grid, [5, 95], [150, 10]);
    expect(sel.count).toBe(2);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    act(() => { screen.getByRole('link', { name: 'Set d' }).dispatchEvent(click); });
    expect(click.defaultPrevented).toBe(true);
    expect(sel.count).toBe(2);
  });

  it('ends a box whose button came up outside the window', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    const grid = place();
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(grid, { button: 0, clientX: 5, clientY: 95, pointerId: 3, pointerType: 'mouse' });
      fireEvent.pointerMove(window, { clientX: 150, clientY: 10, buttons: 1, pointerId: 3 });
      act(() => { vi.advanceTimersByTime(50); });
      fireEvent.pointerMove(window, { clientX: 160, clientY: 10, buttons: 0, pointerId: 3 });
    } finally {
      vi.useRealTimers();
    }
    expect(sel.ids).toEqual(['a', 'b']);
  });

  it('toggles a tile with a long press on touch screens and swallows the tap that ends it', () => {
    let sel!: GridSelection;
    render(<Grid onSel={(s) => { sel = s; }} />);
    place();
    const link = screen.getByRole('link', { name: 'Set b' });
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(link, { clientX: 110, clientY: 10, pointerId: 9, pointerType: 'touch' });
      act(() => { vi.advanceTimersByTime(500); });
      fireEvent.pointerUp(window, { pointerId: 9 });
    } finally {
      vi.useRealTimers();
    }
    expect(sel.ids).toEqual(['b']);
    const tap = new MouseEvent('click', { bubbles: true, cancelable: true });
    act(() => { link.dispatchEvent(tap); });
    expect(tap.defaultPrevented).toBe(true);
    expect(sel.ids).toEqual(['b']);
    // A finger that moves is a scroll, not a long press.
    vi.useFakeTimers();
    try {
      fireEvent.pointerDown(screen.getByRole('link', { name: 'Set c' }), { clientX: 210, clientY: 10, pointerId: 10, pointerType: 'touch' });
      fireEvent.pointerMove(window, { clientX: 210, clientY: 60, pointerId: 10 });
      act(() => { vi.advanceTimersByTime(500); });
    } finally {
      vi.useRealTimers();
    }
    expect(sel.ids).toEqual(['b']);
    // The long press's own context menu is kept away.
    const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    Object.defineProperty(menu, 'pointerType', { value: 'touch' });
    act(() => { link.dispatchEvent(menu); });
    expect(menu.defaultPrevented).toBe(true);
  });

  it('can be turned off, and reports changes', () => {
    const onChange = vi.fn();
    function NoBox() {
      const sel = useGridSelection(IDS, { marquee: false, keys: false, onChange });
      return <TileGrid label="Sets" selection={sel}>{IDS.map((id) => <Tile key={id} id={id} title={id} />)}</TileGrid>;
    }
    render(<NoBox />);
    fireEvent.keyDown(window, { key: 'a', ctrlKey: true, metaKey: true });
    fireEvent.click(screen.getByRole('button', { name: 'Select c' }));
    expect(onChange).toHaveBeenLastCalledWith(['c']);
  });
});

describe('Dropping tiles', () => {
  const rect = (el: Element, x: number, y: number, w = 90, h = 90) => { el.getBoundingClientRect = () => new DOMRect(x, y, w, h); };

  function Studio({ onDrop, onReorder, accepts }: { onDrop: (ids: string[]) => void; onReorder?: (ids: string[]) => void | Promise<void>; accepts?: (t: string) => boolean }) {
    const ids = ['a', 'b', 'c'];
    const sel = useGridSelection(ids);
    const drag = useTileDrag({ ids, type: 'set', selection: sel, onReorder, label: (id) => `Set ${id}`, labelMany: (n) => `${n} sets` });
    return (
      <DragArea>
        <TrashTarget onDrop={onDrop} accepts={accepts} />
        <TileGrid label="Sets" selection={sel} drag={drag}>
          {ids.map((id) => <Tile key={id} id={id} title={`Set ${id}`} />)}
        </TileGrid>
      </DragArea>
    );
  }
  function TrashTarget({ onDrop, accepts }: { onDrop: (ids: string[]) => void; accepts?: (t: string) => boolean }) {
    const drop = useDropTarget({ id: 'trash', label: 'Trash', accepts: accepts && ((p) => accepts(p.type)), onDrop: (p) => onDrop(p.ids) });
    return <RailItem {...drop} icon={<svg />}>Trash</RailItem>;
  }
  const layout = () => {
    rect(screen.getByRole('button', { name: 'Trash' }), 0, 0, 50, 50);
    ['a', 'b', 'c'].forEach((id, i) => rect(screen.getByRole('listitem', { name: `Set ${id}` }), 100 + i * 100, 0));
  };
  const dragTo = async (from: HTMLElement, x: number, y: number) => {
    await act(async () => {
      fireEvent.mouseDown(from, { button: 0, clientX: from.getBoundingClientRect().x + 10, clientY: 10 });
    });
    await act(async () => { fireEvent.mouseMove(document, { clientX: x - 5, clientY: y }); });
    await act(async () => { fireEvent.mouseMove(document, { clientX: x, clientY: y }); });
    await act(async () => { fireEvent.mouseUp(document, { clientX: x, clientY: y }); });
  };

  it('drops the whole selection on a target that takes it', async () => {
    const onDrop = vi.fn();
    render(<Studio onDrop={onDrop} />);
    layout();
    fireEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    fireEvent.click(screen.getByRole('button', { name: 'Select Set c' }));
    await dragTo(screen.getByRole('listitem', { name: 'Set c' }), 20, 20);
    expect(onDrop).toHaveBeenCalledWith(['a', 'c']);
  });

  it('drops one unselected tile alone, and not on a target that refuses it', async () => {
    const onDrop = vi.fn();
    const { unmount } = render(<Studio onDrop={onDrop} />);
    layout();
    fireEvent.click(screen.getByRole('button', { name: 'Select Set a' }));
    await dragTo(screen.getByRole('listitem', { name: 'Set b' }), 20, 20);
    expect(onDrop).toHaveBeenCalledWith(['b']);
    unmount();
    const refused = vi.fn();
    render(<Studio onDrop={refused} accepts={(t) => t === 'image'} />);
    layout();
    await dragTo(screen.getByRole('listitem', { name: 'Set b' }), 20, 20);
    expect(refused).not.toHaveBeenCalled();
  });

  it('reorders within the grid and shows the new order while saving', async () => {
    let finish!: () => void;
    const onReorder = vi.fn(() => new Promise<void>((r) => { finish = r; }));
    render(<Studio onDrop={() => {}} onReorder={onReorder} />);
    layout();
    await dragTo(screen.getByRole('listitem', { name: 'Set a' }), 330, 40);
    expect(onReorder).toHaveBeenCalledWith(['b', 'c', 'a']);
    // Until the data has the new order, the grid shows it with CSS order.
    expect((screen.getByRole('listitem', { name: 'Set a' }) as HTMLElement).style.order).toBe('2');
    await act(async () => { finish(); });
  });
});
