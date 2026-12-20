// Rubber-band selection over a grid, the way file managers do it (used by useGridSelection).
//
// Mouse and pen: press the left button over the grid and drag to select every tile the box touches; Shift adds the
// box to the selection, Ctrl/⌘ flips the tiles in it. A press that moves less than a few pixels stays a normal click;
// after a real drag the click that ends it is swallowed. A plain click on the grid's empty space clears the selection.
// Escape (or the window losing focus) cancels a drag and leaves the selection as it was. Dragging near the edge of
// the scrolling area scrolls it.
// Touch: no box (a swipe scrolls, as everywhere). A long press on a tile toggles it; the tap that ends it is swallowed.
//
// Tiles are found by their `data-select-id` attribute, so the grid can hold anything.
import { useCallback, useEffect, useRef, type CSSProperties, type DragEvent, type MouseEvent, type PointerEvent as RPointerEvent, type RefObject } from 'react';
import type { SelectionStore } from './selection-store.js';

/** How far the pointer moves before a press becomes a drag (or a long press is called off). */
const SLOP = 6;
const TOUCH_SLOP = 10;
const LONG_PRESS_MS = 450;
/** Controls inside a tile keep their own clicks and never start a box. */
const OWN_CLICKS = 'button,input,textarea,select,label,[role="menuitem"],[data-no-marquee]';

export interface MarqueeOptions {
  /** Start a box from a press on a tile too (default). Off while tiles can be dragged: a press on a tile picks it up. */
  fromTiles: boolean;
  /** A long press on a tile with touch. Off while tiles can be dragged (the long press lifts the tile). */
  onLongPress?: (id: string) => void;
}

function scrollerOf(el: HTMLElement | null): HTMLElement | null {
  for (let e = el?.parentElement; e; e = e.parentElement) {
    const o = getComputedStyle(e).overflowY;
    if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight) return e;
  }
  return null; // the window
}

type Press = {
  x0: number; y0: number; cx: number; cy: number;
  base: ReadonlySet<string>;
  mode: 'replace' | 'add' | 'flip';
  /** Pressed on the grid's empty space, not on a tile. */
  onEmpty: boolean;
  dragging: boolean;
  /** The pointer moved since the last frame: the next animation frame updates the box (once per frame, not per event). */
  moved: boolean;
  raf: number;
  off: () => void;
};

export function useMarquee(gridRef: RefObject<HTMLElement | null>, store: SelectionStore, opts: MarqueeOptions) {
  const press = useRef<Press | null>(null);
  const swallowUntil = useRef(0);
  const optsRef = useRef(opts);
  useEffect(() => { optsRef.current = opts; });

  const update = useCallback(() => {
    const s = press.current;
    const grid = gridRef.current;
    if (!s || !grid) return;
    const r = grid.getBoundingClientRect();
    // The box stays inside the grid, whatever the pointer does outside it.
    const x1 = Math.max(0, Math.min(r.width, s.cx - r.left));
    const y1 = Math.max(0, Math.min(r.height, s.cy - r.top));
    if (!s.dragging) {
      if (Math.hypot(s.cx - r.left - s.x0, s.cy - r.top - s.y0) < SLOP) return;
      s.dragging = true;
      window.getSelection()?.removeAllRanges();
    }
    const b = { x: Math.min(s.x0, x1), y: Math.min(s.y0, y1), w: Math.abs(x1 - s.x0), h: Math.abs(y1 - s.y0) };
    store.setBox(b);
    const next = new Set(s.mode === 'replace' ? [] : s.base);
    for (const el of grid.querySelectorAll<HTMLElement>('[data-select-id]')) {
      const t = el.getBoundingClientRect();
      const tx = t.left - r.left;
      const ty = t.top - r.top;
      if (!(tx < b.x + b.w && tx + t.width > b.x && ty < b.y + b.h && ty + t.height > b.y)) continue;
      const id = el.dataset.selectId!;
      if (s.mode === 'flip' && s.base.has(id)) next.delete(id);
      else next.add(id);
    }
    store.setPreview(next);
  }, [gridRef, store]);

  /** Ends the press: commits the box (or clears, for a click on empty space) unless it is cancelled. */
  const finish = useCallback((commit: boolean) => {
    if (commit && press.current?.moved) update(); // the last move, if no frame has drawn it yet
    const s = press.current;
    if (!s) return;
    press.current = null;
    s.off();
    cancelAnimationFrame(s.raf);
    if (commit && s.dragging && store.preview) {
      store.setSelected(store.preview);
      swallowUntil.current = Date.now() + 300; // the click that ends a drag
    } else if (commit && !s.dragging && s.onEmpty && s.mode === 'replace' && store.selected.size) {
      store.setSelected(new Set());
    } else if (s.dragging) {
      swallowUntil.current = Date.now() + 300; // a cancelled drag doesn't click either
    }
    store.setPreview(null);
    store.setBox(null);
  }, [store, update]);

  const startTouch = (e: RPointerEvent) => {
    const tile = (e.target as HTMLElement).closest<HTMLElement>('[data-select-id]');
    const onLong = optsRef.current.onLongPress;
    if (!tile || !onLong) return;
    const id = tile.dataset.selectId!;
    const x0 = e.clientX;
    const y0 = e.clientY;
    const timer = setTimeout(() => {
      off();
      onLong(id);
      navigator.vibrate?.(10);
      // The finger lifting after a long press would click the tile (and open it): swallow that click.
      swallowUntil.current = Number.POSITIVE_INFINITY;
      const release = () => {
        window.removeEventListener('pointerup', release);
        window.removeEventListener('pointercancel', release);
        swallowUntil.current = Date.now() + 400;
      };
      window.addEventListener('pointerup', release);
      window.addEventListener('pointercancel', release);
    }, LONG_PRESS_MS);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId && Math.hypot(ev.clientX - x0, ev.clientY - y0) > TOUCH_SLOP) off();
    };
    // A scroll, a second finger or the finger lifting calls the long press off.
    const off = () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', off);
      window.removeEventListener('pointercancel', off);
      window.removeEventListener('scroll', off, true);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', off);
    window.addEventListener('pointercancel', off);
    window.addEventListener('scroll', off, true);
  };

  const onPointerDown = (e: RPointerEvent) => {
    if (press.current) finish(false); // a press still open (a missed release): never let it commit later
    const t = e.target as HTMLElement;
    if (t.closest(OWN_CLICKS)) return;
    if (e.pointerType === 'touch') return startTouch(e);
    if (e.button !== 0) return;
    const onTile = !!t.closest('[data-select-id]');
    if (onTile && !optsRef.current.fromTiles) return;
    const grid = gridRef.current;
    if (!grid) return;
    const r = grid.getBoundingClientRect();
    const scroller = scrollerOf(grid);
    const move = (ev: PointerEvent) => {
      const s = press.current;
      if (!s || ev.pointerId !== e.pointerId) return;
      // The button came up outside the window (no pointerup reached us): end the drag here.
      if (!(ev.buttons & 1)) return finish(true);
      s.cx = ev.clientX;
      s.cy = ev.clientY;
      // Until the drag starts each move only checks the distance; after that the next animation frame does the
      // work, once however many moves came in.
      if (s.dragging) s.moved = true;
      else update();
      if (s.dragging) ev.preventDefault();
    };
    const up = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId) finish(true); };
    const cancel = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId) finish(false); };
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape' || !press.current?.dragging) return;
      ev.preventDefault();
      ev.stopPropagation(); // Escape cancels the drag only, not the selection too
      finish(false);
    };
    const blur = () => finish(false);
    const selectStart = (ev: Event) => { if (press.current?.dragging) ev.preventDefault(); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key, true);
    window.addEventListener('blur', blur);
    document.addEventListener('selectstart', selectStart);
    press.current = {
      x0: e.clientX - r.left, y0: e.clientY - r.top, cx: e.clientX, cy: e.clientY,
      base: store.selected,
      mode: e.ctrlKey || e.metaKey ? 'flip' : e.shiftKey ? 'add' : 'replace',
      onEmpty: !onTile,
      dragging: false, moved: false, raf: 0,
      off: () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        window.removeEventListener('keydown', key, true);
        window.removeEventListener('blur', blur);
        document.removeEventListener('selectstart', selectStart);
      },
    };
    const tick = () => {
      const s = press.current;
      if (!s) return;
      if (s.moved) { s.moved = false; update(); }
      if (s.dragging) {
        const area = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
        const edge = 48;
        const dy = s.cy < area.top + edge ? -(area.top + edge - s.cy) : s.cy > area.bottom - edge ? s.cy - (area.bottom - edge) : 0;
        if (dy) {
          const v = Math.max(-30, Math.min(30, dy / 2));
          if (scroller) scroller.scrollTop += v;
          else window.scrollBy(0, v);
          update();
        }
      }
      s.raf = requestAnimationFrame(tick);
    };
    press.current.raf = requestAnimationFrame(tick);
  };

  useEffect(() => () => finish(false), [finish]);

  return {
    onPointerDown,
    onClickCapture: (e: MouseEvent) => {
      if (Date.now() < swallowUntil.current) {
        e.stopPropagation();
        e.preventDefault();
        if (swallowUntil.current !== Number.POSITIVE_INFINITY) swallowUntil.current = 0; // only the one click
      }
    },
    // A long press on a tile selects it, so phones don't open their link or image menu over the grid.
    onContextMenu: (e: MouseEvent) => {
      if ((e.nativeEvent as PointerEvent).pointerType === 'touch' || Date.now() < swallowUntil.current) e.preventDefault();
    },
    // The browser's own drag of links and images would fight the box.
    onDragStart: (e: DragEvent) => e.preventDefault(),
  };
}

/** iOS has no contextmenu event: this keeps its link and image callout off the long press. */
export const marqueeStyle = { WebkitTouchCallout: 'none' } as CSSProperties;
