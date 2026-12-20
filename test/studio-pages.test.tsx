import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionMenu, Button, buttonClass, Dialog, Menu, MenuItem, PageBar, PanelSection, Popover, PopoverAnchor, PopoverItem, Select, ThemeScope, Tile, TileGrid,
  TileGridSpacer, TileGroup, useGridSelection, usePopover, useTileColumns, type GridSelection,
} from '../src/index.js';

function Grouped({ onSel }: { onSel: (s: GridSelection) => void }) {
  const groups = [{ label: 'Drafts', ids: ['a', 'b'] }, { label: 'Live', ids: ['c', 'd'] }];
  const sel = useGridSelection(groups.flatMap((g) => g.ids));
  onSel(sel);
  return (
    <TileGrid label="Sets" selection={sel}>
      {groups.map((g) => (
        <TileGroup key={g.label} label={g.label} meta={`${g.ids.length} sets`} actions={<button type="button">Sort {g.label}</button>}>
          {g.ids.map((id) => <Tile key={id} id={id} title={`Set ${id}`} href={`#${id}`} />)}
        </TileGroup>
      ))}
      <TileGridSpacer height={0} />
      <TileGridSpacer height={120} />
    </TileGrid>
  );
}

describe('TileGroup, TileGridSpacer and useTileColumns', () => {
  it('heads each group inside one grid, and one selection spans the groups', () => {
    let sel!: GridSelection;
    render(<Grouped onSel={(s) => { sel = s; }} />);
    const heads = screen.getAllByRole('heading', { level: 3 });
    expect(heads.map((h) => h.textContent)).toEqual(['Drafts', 'Live']);
    expect(heads[0]!.closest('[data-pv="tile-group"]')?.textContent).toContain('2 sets');
    fireEvent.click(screen.getByRole('button', { name: 'Select Set b' }));
    fireEvent.click(screen.getByRole('link', { name: 'Set c' }), { shiftKey: true });
    expect(sel.ids).toEqual(['b', 'c']);
    // The group's own buttons are not tile clicks.
    fireEvent.click(screen.getByRole('button', { name: 'Sort Live' }));
    expect(sel.ids).toEqual(['b', 'c']);
  });

  it('renders spacers only for a height, hidden from assistive tech', () => {
    render(<Grouped onSel={() => {}} />);
    const spacers = document.querySelectorAll('.pv-tile-spacer');
    expect(spacers).toHaveLength(1);
    expect((spacers[0] as HTMLElement).style.height).toBe('120px');
    expect(spacers[0]!.getAttribute('aria-hidden')).toBe('true');
  });

  it('reads the column count from the grid', () => {
    function Probe() {
      const { ref, columns } = useTileColumns();
      // jsdom has no grid layout: the inline columns stand in for what the browser computes.
      return <TileGrid ref={ref} label={`${columns} columns`} style={{ gridTemplateColumns: '120px 120px 120px' }}><Tile title="A" /></TileGrid>;
    }
    render(<Probe />);
    expect(screen.getByRole('list', { name: '3 columns' })).toBeTruthy();
  });
});

describe('Menus and popovers above the page', () => {
  it('portals a menu out of its wrapper, into a box-less layer that keeps className', async () => {
    render(<div data-testid="tile"><Menu className="my-menu" label="Set actions" trigger={() => <button type="button">More</button>}><MenuItem>Rename</MenuItem></Menu></div>);
    const trigger = screen.getByRole('button', { name: 'More' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu', { name: 'Set actions' });
    expect(screen.getByTestId('tile').contains(menu)).toBe(false);
    const layer = menu.closest('[data-pv="menu-layer"]') as HTMLElement;
    expect(layer.classList.contains('my-menu')).toBe(true);
    expect(layer.style.display).toBe('contents');
  });

  it('keeps a ThemeScope’s tokens: the menu portals into the scope', async () => {
    render(<ThemeScope scheme="dark" data-testid="scope"><ActionMenu label="Actions"><MenuItem>Rename</MenuItem></ActionMenu></ThemeScope>);
    screen.getByRole('button', { name: 'Actions' }).focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    expect(screen.getByTestId('scope').contains(menu)).toBe(true);
  });

  it('stays inside an open dialog, so picking an item is not an outside click', async () => {
    const pick = vi.fn();
    render(<Dialog title="Edit" onClose={() => {}}><ActionMenu label="Actions"><MenuItem onClick={pick}>Rename</MenuItem></ActionMenu></Dialog>);
    const dialog = await screen.findByRole('dialog');
    screen.getByRole('button', { name: 'Actions' }).focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    expect(dialog.contains(menu)).toBe(true);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
    expect(pick).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('portals a popover out of its anchor', async () => {
    function Picker() {
      const { anchor, open, setOpen } = usePopover();
      return (
        <div data-testid="bar">
          <PopoverAnchor anchor={anchor}>
            <button type="button" onClick={() => setOpen((o) => !o)}>Range</button>
            <Popover open={open} label="Ranges"><PopoverItem onClick={() => {}}>7 days</PopoverItem></Popover>
          </PopoverAnchor>
        </div>
      );
    }
    render(<Picker />);
    await userEvent.click(screen.getByRole('button', { name: 'Range' }));
    const panel = await screen.findByRole('dialog', { name: 'Ranges' });
    expect(screen.getByTestId('bar').contains(panel)).toBe(false);
  });
});

describe('PageBar', () => {
  it('renders crumbs, an h1 title, meta and actions', () => {
    render(<PageBar crumbs={[{ label: 'Library', href: '#library' }]} title="Autumn" meta="24 images" actions={<Button size="sm">Share</Button>} />);
    expect(screen.getByRole('banner').getAttribute('data-pv')).toBe('page-bar');
    expect(screen.getByRole('heading', { level: 1, name: 'Autumn' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).querySelector('a')?.getAttribute('href')).toBe('#library');
    expect(screen.getByText('24 images').getAttribute('data-part')).toBe('meta');
    expect(screen.getByRole('button', { name: 'Share' }).closest('[data-part="actions"]')).toBeTruthy();
  });

  it('can lead with a control instead of a title, named by a hidden h1', () => {
    render(<PageBar label="Prompt" lead={<button type="button">Style</button>} actions={<Button size="sm">Generate</Button>} />);
    const h1 = screen.getByRole('heading', { level: 1, name: 'Prompt' });
    expect(h1.className).toBe('pv-sr-only');
    expect(screen.getByRole('button', { name: 'Style' }).closest('[data-part="slot"]')).toBeTruthy();
    expect(document.querySelector('[data-part="title"]')).toBeNull();
  });

  it('wraps its actions onto a second line, and SidePanelLayout drops the gap it takes off', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/shells/react-shells.css'), 'utf8');
    expect(css).toMatch(/\.pv-page-bar \{[^}]*flex-wrap: wrap;/);
    expect(css).toMatch(/\.pv-page-bar-lead \{[^}]*flex: 1 1 auto;/);
    expect(css).toMatch(/\.pv-page-bar-actions \{[^}]*flex-wrap: wrap;/);
    const panels = readFileSync(join(process.cwd(), 'src/styles/components/side-panels.css'), 'utf8');
    expect(panels).toMatch(/\.pv-side-panel-layout \{\s*--page-bar-gap: 0px;/);
    expect(panels).toMatch(/padding: 8px 0 4px var\(--panel-section-indent\);/);
  });

  it('leaves out empty crumbs and meta', () => {
    render(<PageBar title="Queue" />);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(document.querySelector('[data-part="meta"]')).toBeNull();
  });
});

describe('PanelSection', () => {
  it('folds, shows the summary while folded, and keeps the aside outside the toggle', async () => {
    const onOpenChange = vi.fn();
    render(<PanelSection title="Grain" summary="Soft light · 40%" aside={<button type="button">Reset</button>} onOpenChange={onOpenChange}><p>Amount</p></PanelSection>);
    const toggle = screen.getByRole('button', { name: /Grain/ });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.queryByText('Soft light · 40%')).toBeNull();
    expect(screen.getByText('Amount')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Grain' })).toBeTruthy();
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Soft light · 40%')).toBeTruthy();
    expect(screen.getByText('Amount').closest('[hidden]')).toBeTruthy();
    expect(toggle.contains(screen.getByRole('button', { name: 'Reset' }))).toBe(false);
  });

  it('starts folded with defaultOpen false, follows `open` when controlled and remembers under a key', async () => {
    const { unmount } = render(<PanelSection title="Layout" defaultOpen={false} remember="t-layout"><p>Scale</p></PanelSection>);
    const toggle = screen.getByRole('button', { name: 'Layout' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(toggle);
    unmount();
    render(<PanelSection title="Layout" defaultOpen={false} remember="t-layout"><p>Scale</p></PanelSection>);
    expect(screen.getByRole('button', { name: 'Layout' }).getAttribute('aria-expanded')).toBe('true');

    function Controlled() {
      const [open, setOpen] = useState(false);
      return <PanelSection title="Color" open={open} onOpenChange={setOpen}><p>Hue</p></PanelSection>;
    }
    render(<Controlled />);
    const color = screen.getByRole('button', { name: 'Color' });
    await userEvent.click(color);
    expect(color.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('Big buttons and small selects', () => {
  it('has xl and lg sizes, a success tone and a key hint', () => {
    render(<><Button size="xl" variant="success" kbd="A">Accept</Button><Button size="lg" kbd="⌘↵" aria-keyshortcuts="Meta+Enter">Send</Button></>);
    const accept = screen.getByRole('button', { name: 'Accept' });
    expect(accept.className).toContain('pv-btn-ok');
    expect(accept.className).toContain('pv-btn-xl');
    expect(accept.getAttribute('aria-keyshortcuts')).toBe('A');
    const hint = accept.querySelector('[data-part="kbd"]')!;
    expect(hint.tagName).toBe('KBD');
    expect(hint.getAttribute('aria-hidden')).toBe('true');
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter');
    expect(send.className).toContain('pv-btn-lg');
    // lg and xl do not reuse .pv-lg, which cards and headings use.
    expect(buttonClass({ size: 'lg' })).not.toMatch(/\bpv-lg\b/);
  });

  it('a small Select keeps the select class with its size', () => {
    render(<Select size="sm" label="Event" value="a" onChange={() => {}} options={[{ value: 'a', label: 'All' }]} />);
    const select = screen.getByRole('combobox');
    expect(select.className).toMatch(/\bpv-in\b/);
    expect(select.className).toMatch(/\bpv-sm\b/);
    // .pv-sm (buttons layer, after the select's own) resets padding; the select gets its arrow room back.
    const css = readFileSync(join(process.cwd(), 'src/styles/components/buttons.css'), 'utf8');
    expect(css).toMatch(/select\.pv-in\.pv-sm,\s*select\.pv-in\.pv-xs\s*\{\s*padding-right: 32px;/);
  });
});

