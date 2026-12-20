import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Avatar, Menu, MenuCheckboxItem, MenuItem, MenuRadioGroup, MenuRadioItem, RailUserMenu, SidebarUserMenu, ToolbarSeparator, UserMenu,
} from '../src/index.js';
import { arrayMove, SortableList } from '../src/dnd.js';

function LineMenu({ onCancel }: { onCancel: () => void }) {
  const [stage, setStage] = useState('review');
  const [archived, setArchived] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  return (
    <>
      <p data-testid="stage">{stage}</p>
      <Menu label="Line actions" footer={status} trigger={(open) => <button type="button" aria-expanded={open}>Open</button>}>
        <MenuRadioGroup label="Stage" value={stage} onValueChange={setStage}>
          <MenuRadioItem value="draft">Draft</MenuRadioItem>
          <MenuRadioItem value="review">In review</MenuRadioItem>
          <MenuRadioItem value="live" disabled>Live</MenuRadioItem>
        </MenuRadioGroup>
        <MenuCheckboxItem checked={archived} onCheckedChange={setArchived}>Show archived</MenuCheckboxItem>
        <MenuItem closeOnClick={false} onClick={() => { onCancel(); setStatus('Removed 12 from the queue.'); }}>Cancel queued renders</MenuItem>
      </Menu>
    </>
  );
}

describe('Menu choices', () => {
  it('checks the current choice, keeps open for toggles and keepOpen items, and shows the footer', async () => {
    const onCancel = vi.fn();
    render(<LineMenu onCancel={onCancel} />);
    // jsdom: Base UI menus open from the keyboard.
    screen.getByRole('button', { name: 'Open' }).focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');
    expect(screen.getByRole('group', { name: 'Stage' })).toBeTruthy();
    expect(screen.getByRole('menuitemradio', { name: 'In review' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('menuitemradio', { name: 'Draft' }).getAttribute('aria-checked')).toBe('false');
    // Every choice has the check slot, checked or not.
    expect(screen.getByRole('menuitemradio', { name: 'Draft' }).querySelector('.pv-menu-check')).toBeTruthy();
    // A toggle keeps the menu open.
    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Show archived' }));
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show archived' }).getAttribute('aria-checked')).toBe('true');
    // So does an item with closeOnClick={false}; its result shows in the footer.
    fireEvent.click(screen.getByRole('menuitem', { name: 'Cancel queued renders' }));
    expect(onCancel).toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toBe('Removed 12 from the queue.');
    // Picking a radio item closes the menu.
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Draft' }));
    expect(screen.getByTestId('stage').textContent).toBe('draft');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });
});

describe('Account menus with a photo', () => {
  it('draws the photo and names the button after the person', () => {
    render(<>
      <UserMenu initials="ML" name="Maya Lindqvist" avatar={<Avatar initials="ML" src="/maya.jpg" />}><MenuItem>Sign out</MenuItem></UserMenu>
      <RailUserMenu initials="TW" name="Tom Wu" avatar={<Avatar initials="TW" src="/tom.jpg" />}><MenuItem>Sign out</MenuItem></RailUserMenu>
      <RailUserMenu initials="AB"><MenuItem>Sign out</MenuItem></RailUserMenu>
      <SidebarUserMenu initials="JK" name="Jo Kim" avatar={<Avatar initials="JK" src="/jo.jpg" />}><MenuItem>Sign out</MenuItem></SidebarUserMenu>
    </>);
    const maya = screen.getByRole('button', { name: 'Account menu: Maya Lindqvist' });
    expect(maya.querySelector('img')!.getAttribute('src')).toBe('/maya.jpg');
    expect(maya.querySelector('.pv-av-photo')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Account menu: Tom Wu' }).querySelector('img')).toBeTruthy();
    // Without a photo the initials still name it.
    expect(screen.getByRole('button', { name: 'Account menu: AB' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Jo Kim/ }).querySelector('img')!.getAttribute('src')).toBe('/jo.jpg');
  });
});

describe('ToolbarSeparator', () => {
  it('is a vertical separator', () => {
    render(<ToolbarSeparator />);
    expect(screen.getByRole('separator').getAttribute('aria-orientation')).toBe('vertical');
  });
});

describe('SortableList', () => {
  const LAYERS = [{ id: 'a', name: 'Title' }, { id: 'b', name: 'Photo' }, { id: 'c', name: 'Paper' }];
  it('renders rows with grips named after them, and lifts and cancels from the keyboard', async () => {
    const onMove = vi.fn();
    render(
      <SortableList label="Layers" items={LAYERS} getId={(l) => l.id} itemLabel={(l) => l.name} onMove={onMove}>
        {(l, row) => <>{row.handle}<span>{l.name}</span><span data-testid={`i-${l.id}`}>{row.index}</span></>}
      </SortableList>,
    );
    expect(screen.getByRole('list', { name: 'Layers' }).querySelectorAll('li').length).toBe(3);
    const grip = screen.getByRole('button', { name: 'Move Photo' });
    expect(grip.getAttribute('aria-roledescription')).toBe('Drag handle');
    expect(screen.getByTestId('i-c').textContent).toBe('2');
    grip.focus();
    await act(async () => { await userEvent.keyboard(' '); });
    expect(grip.closest('li')!.getAttribute('data-state')).toBe('dragging');
    expect(document.querySelector('[data-part="drag-overlay"]')!.textContent).toContain('Photo');
    await act(async () => { await userEvent.keyboard('{Escape}'); });
    expect(grip.closest('li')!.hasAttribute('data-state')).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
  });

  it('disables the grips', () => {
    render(<SortableList label="Layers" items={LAYERS} getId={(l) => l.id} onMove={() => {}} disabled>{(l, row) => <>{row.handle}{l.name}</>}</SortableList>);
    expect((screen.getByRole('button', { name: 'Move a' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('arrayMove moves one item', () => {
    expect(arrayMove(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(arrayMove(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });
});
