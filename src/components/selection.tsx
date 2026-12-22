import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type DragEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { marqueeStyle, useMarquee } from '../internal/marquee.js';
import { SelectionStore, type Box } from '../internal/selection-store.js';
import { isMac } from '../internal/platform.js';
import { numberFormat } from '../internal/format.js';
import { cx, useUI } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';
import { Button } from './Button.js';
import { IX } from '../icons.js';

export interface GridSelectionOptions {
  /** Ctrl/⌘ A selects every tile and Escape clears, while focus is not in a field. Default true; turn it off when two grids share a page. */
  keys?: boolean;
  /** Drag a box over the grid to select. Default true. */
  marquee?: boolean;
  /** Called with the new selection after every change (the view's own state can follow it). */
  onChange?: (ids: string[]) => void;
}

/** What useGridSelection returns. Hand it to TileGrid `selection`; read it for the selection's actions. */
export interface GridSelection {
  /** The selected ids, in view order. */
  ids: string[];
  /** The selected ids as a set. */
  selected: ReadonlySet<string>;
  count: number;
  /** Something is selected: a click on a tile now toggles it instead of opening it. */
  selecting: boolean;
  allSelected: boolean;
  /** Whether `id` is selected (the dragged box's preview not included). */
  has: (id: string) => boolean;
  /** Toggles one tile; `range` selects every tile from the last one toggled. */
  toggle: (id: string, range?: boolean) => void;
  /** Replaces the selection. */
  select: (ids: Iterable<string>) => void;
  selectAll: () => void;
  clear: () => void;
  /** @internal What TileGrid and Tile use: the store tiles subscribe to, and the grid's handlers. */
  readonly grid: SelectionGrid;
}

/** @internal */
export interface MarqueeHandlers {
  onPointerDown: (e: PointerEvent) => void;
  onClickCapture: (e: MouseEvent) => void;
  onContextMenu: (e: MouseEvent) => void;
  onDragStart: (e: DragEvent) => void;
  style: CSSProperties;
}

/** @internal */
export interface SelectionGrid {
  store: SelectionStore;
  ref: (el: HTMLElement | null) => void;
  handlers: MarqueeHandlers | null;
  /** A click on a tile: with Ctrl/⌘ or Shift, or while something is selected, it toggles instead of opening. */
  click: (id: string, e: MouseEvent) => void;
  toggle: (id: string, range?: boolean) => void;
  /** Turns the box off for presses on tiles (they pick the tile up instead) and the touch long press. */
  setDraggable: (on: boolean) => void;
}

/**
 * Selecting tiles in a grid the way file managers do: Ctrl/⌘-click or a tile's check toggles it, Shift-click selects
 * a range, once something is selected any click toggles, a box dragged over the grid selects every tile it touches
 * (Shift adds, Ctrl/⌘ flips), a click on empty space clears, a long press toggles on touch screens, Ctrl/⌘ A selects
 * all and Escape clears.
 *
 * `ids` are the tiles shown, in order (for ranges and Select all). A tile that leaves the view (a tab or filter
 * change) leaves the selection. Pass the result to TileGrid `selection` and to SelectionBar.
 */
export function useGridSelection(ids: readonly string[], { keys = true, marquee = true, onChange }: GridSelectionOptions = {}): GridSelection {
  const [store] = useState(() => new SelectionStore());
  const selected = useSyncExternalStore(store.subscribe, () => store.selected, () => store.selected);
  const anchor = useRef<string | null>(null);
  const idsRef = useRef(ids);
  const gridEl = useRef<HTMLElement | null>(null);
  const [draggable, setDraggable] = useState(false);
  const onChangeRef = useRef(onChange);
  useEffect(() => { idsRef.current = ids; onChangeRef.current = onChange; });

  // Report changes (after commit, once per change).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    onChangeRef.current?.(idsRef.current.filter((id) => selected.has(id)));
  }, [selected]);

  // A tile that leaves the view leaves the selection.
  const shownKey = ids.join('\u0000');
  useEffect(() => {
    if (!store.selected.size) return;
    const shown = new Set(idsRef.current);
    store.setSelected(new Set([...store.selected].filter((id) => shown.has(id))));
  }, [shownKey, store]);

  const api = useMemo(() => {
    const toggle = (id: string, range = false) => {
      const next = new Set(store.selected);
      const from = anchor.current;
      if (range && from) {
        const list = idsRef.current;
        const i = list.indexOf(from);
        const j = list.indexOf(id);
        if (i >= 0 && j >= 0) {
          for (const x of list.slice(Math.min(i, j), Math.max(i, j) + 1)) next.add(x);
          store.setSelected(next);
          anchor.current = id;
          return;
        }
      }
      if (next.has(id)) next.delete(id);
      else next.add(id);
      store.setSelected(next);
      anchor.current = id;
    };
    const select = (list: Iterable<string>) => store.setSelected(new Set(list));
    const selectAll = () => store.setSelected(new Set(idsRef.current));
    const clear = () => { store.setSelected(new Set()); anchor.current = null; };
    const click = (id: string, e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || store.selected.size > 0) {
        e.preventDefault();
        toggle(id, e.shiftKey);
      }
    };
    return { toggle, select, selectAll, clear, click };
  }, [store]);

  const live = useMarquee(gridEl, store, { fromTiles: !draggable, onLongPress: draggable ? undefined : (id) => api.toggle(id) });
  // Stable handlers that call the latest ones, so the grid object (and every tile reading it) stays the same.
  const liveRef = useRef(live);
  useEffect(() => { liveRef.current = live; });
  const handlers = useMemo<MarqueeHandlers>(() => ({
    onPointerDown: (e) => liveRef.current.onPointerDown(e),
    onClickCapture: (e) => liveRef.current.onClickCapture(e),
    onContextMenu: (e) => liveRef.current.onContextMenu(e),
    onDragStart: (e) => liveRef.current.onDragStart(e),
    style: marqueeStyle,
  }), []);
  const setRef = useCallback((el: HTMLElement | null) => { gridEl.current = el; }, []);
  const grid = useMemo<SelectionGrid>(() => ({
    store, ref: setRef, handlers: marquee ? handlers : null, click: api.click, toggle: api.toggle, setDraggable,
  }), [store, setRef, marquee, handlers, api]);

  useEffect(() => {
    if (!keys) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest('[role="dialog"],[role="menu"],[role="listbox"]'))) return;
      if ((isMac() ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === 'a' && idsRef.current.length) {
        e.preventDefault();
        api.selectAll();
      } else if (e.key === 'Escape' && store.selected.size) {
        e.preventDefault();
        api.clear();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [keys, api, store]);

  const ordered = ids.filter((id) => selected.has(id));
  return {
    ids: ordered,
    selected,
    count: ordered.length,
    selecting: selected.size > 0,
    allSelected: ids.length > 0 && ordered.length === ids.length,
    has: (id) => selected.has(id),
    toggle: api.toggle,
    select: api.select,
    selectAll: api.selectAll,
    clear: api.clear,
    grid,
  };
}

/** @internal Whether tile `id` shows as selected (the box's preview included). Re-renders only when that changes. */
export function useTileSelected(grid: SelectionGrid | null | undefined, id: string | undefined): boolean {
  const store = grid?.store;
  return useSyncExternalStore(
    store?.subscribe ?? noSubscribe,
    () => (store && id !== undefined ? store.shows(id) : false),
    () => false,
  );
}

/** @internal Whether anything is selected. Re-renders only when that changes. */
export function useSelecting(grid: SelectionGrid | null | undefined): boolean {
  const store = grid?.store;
  return useSyncExternalStore(store?.subscribe ?? noSubscribe, () => !!store && store.selected.size > 0, () => false);
}

const noSubscribe = () => () => {};

/** @internal The dragged box, drawn by TileGrid. */
export function MarqueeBox({ grid }: { grid: SelectionGrid }) {
  const store = grid.store;
  const box: Box | null = useSyncExternalStore(store.subscribe, () => store.box, () => null);
  if (!box || (!box.w && !box.h)) return null;
  return <div className="pv-marquee" data-part="marquee" aria-hidden="true" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />;
}

type SelectionBarOwn = {
  selection: GridSelection;
  /** Instead of "N selected". */
  label?: ReactNode;
  /** The actions for the selection: Buttons. */
  children?: ReactNode;
  /** A line under the bar: the last action's result. */
  note?: ReactNode;
  /** The last action's error, in place of the note. */
  error?: ReactNode;
  /** Hide "Select all" (a narrow column). */
  compact?: boolean;
  className?: string;
};

/**
 * The bar at the bottom of the view while tiles are selected: how many, Select all, the actions, Clear, and a
 * line for the last action's result. It stays in view at the bottom while the grid scrolls. Nothing is selected: nothing shows.
 */
export function SelectionBar({ selection, label, children, note, error, compact, className, ...rest }: SelectionBarOwn & RootProps<'div', SelectionBarOwn>) {
  const { locale, messages: m } = useUI();
  if (!selection.selecting) return null;
  const mod = isMac() ? '⌘A' : 'Ctrl A';
  return (
    <div {...rest} className={cx('pv-selection-bar', className)} data-pv="selection-bar" role="region" aria-label={m.selection}>
      <span className="pv-selection-count" data-part="count" aria-live="polite">{label ?? m.selectedCount(selection.count, (n) => numberFormat(locale).format(n))}</span>
      {!selection.allSelected && !compact && (
        <Button variant="ghost" size="xs" onClick={selection.selectAll}>{m.selectAll} <kbd className="pv-kbd" aria-hidden="true">{mod}</kbd></Button>
      )}
      <span className="pv-grow" />
      {children}
      <Button variant="ghost" size="xs" onClick={selection.clear} aria-keyshortcuts="Escape"><IX size={14} />{m.clear}</Button>
      {(note || error) && <span className={cx('pv-selection-note', !!error && 'pv-selection-error')} data-part="note" role={error ? 'alert' : undefined}>{error ?? note}</span>}
    </div>
  );
}
