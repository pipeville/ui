import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, MouseSensor, pointerWithin, TouchSensor, useDroppable, useSensor, useSensors,
  type Announcements, type CollisionDetection, type DragEndEvent, type DragStartEvent, type DropAnimation,
} from '@dnd-kit/core';
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx, useMessages } from '../ui-context.js';
import type { RootProps } from '../internal/props.js';
import type { GridSelection } from './selection.js';
import type { TileDragRender, TileGridDrag } from './Tile.js';

/** What is being dragged: one tile, or every selected tile when the grabbed one is selected. */
export interface DragPayload {
  /** The source's kind of thing ("set", "image"), so a target can take some kinds and refuse others. */
  type: string;
  /** The dragged tiles' ids, in view order. */
  ids: string[];
  /** For screen readers: "Beach day" or "3 sets". */
  label: string;
}

export type DropState = 'ready' | 'over' | 'blocked';

interface Source {
  type: string;
  payloadFor: (id: string) => DragPayload;
  /** Reorders when the source allows it; false when the drop changes nothing. */
  reorder: ((moved: string[], over: string) => boolean) | null;
  render: (id: string) => ReactNode;
  labelOf: (id: string) => string;
}

interface Target { label: string; accepts?: (p: DragPayload) => boolean; onDrop: (p: DragPayload) => void | Promise<void> }

interface AreaApi {
  sources: Map<string, Source>;
  targets: Map<string, Target>;
  /** The payload being dragged and which tile was grabbed. */
  active: { source: string; id: string; payload: DragPayload } | null;
}
const AreaCtx = createContext<AreaApi | null>(null);

const SOURCE = 'pv-tiles:';
const TARGET = 'pv-target:';

type DragAreaOwn = { children: ReactNode };

/**
 * Where tiles can be dragged: wrap the part of the app that holds both the TileGrids and the places their tiles can be
 * dropped on (usually the whole shell, so a rail item like Trash can take them). A grid with `drag` and no DragArea
 * around it gets one of its own, for reordering within the grid.
 */
export function DragArea({ children }: DragAreaOwn) {
  const m = useMessages();
  const [active, setActive] = useState<AreaApi['active']>(null);
  const [registry] = useState(() => ({ sources: new Map<string, Source>(), targets: new Map<string, Target>() }));
  const api = useMemo<AreaApi>(() => ({ ...registry, active }), [registry, active]);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const parse = (raw: unknown) => {
    const s = String(raw);
    if (s.startsWith(TARGET)) return { kind: 'target' as const, key: s.slice(TARGET.length) };
    const rest = s.slice(SOURCE.length);
    const at = rest.indexOf(':');
    return { kind: 'tile' as const, source: rest.slice(0, at), id: rest.slice(at + 1) };
  };

  const onDragStart = (e: DragStartEvent) => {
    const a = parse(e.active.id);
    if (a.kind !== 'tile') return;
    const src = registry.sources.get(a.source);
    if (src) setActive({ source: a.source, id: a.id, payload: src.payloadFor(a.id) });
  };

  const swallowClick = () => {
    // The release that ends a drag must not also click the tile under it (and open it).
    const stop = (ev: MouseEvent) => { ev.stopPropagation(); ev.preventDefault(); };
    // Dropped by signal, not through `window`, which may be gone when the timer fires (a test's page closing).
    const expired = new AbortController();
    window.addEventListener('click', stop, { capture: true, once: true, signal: expired.signal });
    setTimeout(() => expired.abort(), 300);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const cur = active;
    setActive(null);
    swallowClick();
    if (!cur || !e.over) return;
    const over = parse(e.over.id);
    if (over.kind === 'target') {
      const t = registry.targets.get(over.key);
      if (t && (!t.accepts || t.accepts(cur.payload))) void Promise.resolve(t.onDrop(cur.payload)).catch(() => {});
      return;
    }
    if (over.source !== cur.source) return;
    registry.sources.get(cur.source)?.reorder?.(cur.payload.ids, over.id);
  };

  const labelOfOver = (raw: unknown) => {
    const o = parse(raw);
    if (o.kind === 'target') return registry.targets.get(o.key)?.label ?? m.theTarget;
    return registry.sources.get(o.source)?.labelOf(o.id) ?? m.aTile;
  };
  const what = () => active?.payload.label ?? m.theTile;
  const announcements: Announcements = {
    onDragStart: () => m.pickedUp(what()),
    onDragOver: ({ over }) => (over ? m.isOver(what(), labelOfOver(over.id)) : m.notOverPlace(what())),
    onDragEnd: ({ over }) => (over ? m.droppedOn(what(), labelOfOver(over.id)) : m.droppedBack(what())),
    onDragCancel: () => m.dragCancelled(what()),
  };

  const overlay = active ? registry.sources.get(active.source) : undefined;
  const count = active?.payload.ids.length ?? 0;
  return (
    <AreaCtx.Provider value={api}>
      <DndContext sensors={sensors} collisionDetection={collision} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActive(null)}
        accessibility={{ announcements, screenReaderInstructions: { draggable: m.dragTileHelp } }}>
        {children}
        <DragOverlay dropAnimation={count > 1 ? null : dropAnimation}>
          {active && overlay ? (
            <div className="pv-tile-stack" data-part="drag-overlay" data-count={count > 2 ? 3 : count}>
              {/* The other picked-up tiles, fanned out behind the grabbed one (at most two show). */}
              {active.payload.ids.filter((x) => x !== active.id).slice(0, 2).reverse().map((x, i, all) => (
                <div key={x} className="pv-tile-stack-under" data-depth={all.length - i} aria-hidden="true">{overlay.render(x)}</div>
              ))}
              {overlay.render(active.id)}
              {count > 1 && <span className="pv-tile-stack-count" aria-hidden="true">{count}</span>}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </AreaCtx.Provider>
  );
}

/** Drop targets under the pointer win over tiles; with the keyboard (no pointer), the nearest tile. */
const collision: CollisionDetection = (args) => {
  if (!args.pointerCoordinates) return closestCenter(args);
  const hits = pointerWithin(args);
  const target = hits.find((h) => String(h.id).startsWith(TARGET));
  if (target) return [target];
  return hits.length ? hits : closestCenter(args);
};

const dropAnimation: DropAnimation = { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

export interface TileDragOptions {
  /** The tiles in the grid, in order. */
  ids: readonly string[];
  /** What kind of thing the tiles are ("set", "image"), for targets that take only some kinds. Default "tile". */
  type?: string;
  /** The grid's selection: a selected tile carries every selected tile with it. */
  selection?: GridSelection;
  /** A tile's name, for announcements. Default: its id. */
  label?: (id: string) => string;
  /** "3 sets": the name of several tiles at once. Default "N tiles". */
  labelMany?: (n: number) => string;
  /**
   * Turns on reordering: called with the new order once tiles are dropped somewhere else in the grid. The tiles show
   * in the new order at once and stay there while this runs; resolve once `ids` has the new order (after a refetch),
   * or throw and they go back.
   */
  onReorder?: (ids: string[]) => void | Promise<void>;
}

let sourceSeq = 0;

/**
 * Drag and drop for a TileGrid: pass the result to TileGrid `drag`. Tiles lift after a few pixels with the mouse
 * (clicks still open them), after a short press on touch screens, and with Space or Enter from the keyboard. With
 * `onReorder` they can be moved within the grid; with useDropTarget elsewhere (in the same DragArea) they can be
 * dropped on other places. Picking up a selected tile picks up the whole selection.
 */
export function useTileDrag({ ids, type = 'tile', selection, label, labelMany, onReorder }: TileDragOptions): TileGridDrag {
  const [key] = useState(() => `g${++sourceSeq}`);
  const [pending, setPending] = useState<string[] | null>(null);
  const { tileCount } = useMessages();
  const latest = useRef({ ids, type, selection, label, labelMany, onReorder, tileCount });
  useEffect(() => { latest.current = { ids, type, selection, label, labelMany, onReorder, tileCount }; });
  // Render functions of the mounted tiles, for the copy under the pointer.
  const [renders] = useState(() => new Map<string, () => ReactNode>());
  // A saved order that the data now shows (or that went back) stops overriding it.
  const idsKey = ids.join('\u0000');
  const [lastKey, setLastKey] = useState(idsKey);
  if (idsKey !== lastKey) { setLastKey(idsKey); if (pending) setPending(null); }

  const source = useMemo<Source>(() => ({
    get type() { return latest.current.type; },
    labelOf: (id) => latest.current.label?.(id) ?? id,
    payloadFor: (id) => {
      const { selection: sel, ids: all, type: t, label: one, labelMany: many } = latest.current;
      const list = sel?.has(id) && sel.count > 1 ? all.filter((x) => sel.has(x)) : [id];
      return { type: t, ids: list, label: list.length > 1 ? (many ?? latest.current.tileCount)(list.length) : (one?.(id) ?? id) };
    },
    reorder: (moved, over) => {
      const { onReorder: save, ids: all } = latest.current;
      if (!save) return false;
      const next = reorder(all, moved, over);
      if (!next) return false;
      setPending(next);
      void Promise.resolve(save(next)).catch(() => setPending(null));
      return true;
    },
    render: (id) => renders.get(id)?.() ?? null,
  }), [renders]);

  const order = pending ?? ids;
  const sortable = !!onReorder;
  return useMemo<GridDrag>(() => ({ Container: SourceHost, Item: DragItem, key, source, renders, order, pending: !!pending, sortable }), [key, source, renders, order, pending, sortable]);
}

/** The object useTileDrag returns: TileGrid renders its Container and Item, which read the rest. */
interface GridDrag extends TileGridDrag { key: string; source: Source; renders: Map<string, () => ReactNode>; order: readonly string[]; pending: boolean; sortable: boolean }
const GridCtx = createContext<GridDrag | null>(null);

function SourceHost({ drag, children }: { drag: TileGridDrag; children: ReactNode }) {
  const area = useContext(AreaCtx);
  const g = drag as GridDrag;
  if (!area) return <DragArea><SourceHost drag={drag}>{children}</SourceHost></DragArea>;
  return <GridCtx.Provider value={g}><Registered area={area} g={g}>{children}</Registered></GridCtx.Provider>;
}

function Registered({ area, g, children }: { area: AreaApi; g: GridDrag; children: ReactNode }) {
  const { sources } = area;
  useEffect(() => {
    sources.set(g.key, g.source);
    return () => { sources.delete(g.key); };
  }, [sources, g.key, g.source]);
  // Tiles carried along with the grabbed one leave the grid while they ride, so the gap shows where they all land.
  const active = area.active;
  const carried = active && active.source === g.key && active.payload.ids.length > 1 ? active.payload.ids : null;
  const items = useMemo(
    () => g.order.filter((id) => !carried || id === active?.id || !carried.includes(id)).map((id) => `${SOURCE}${g.key}:${id}`),
    [g.order, g.key, carried, active?.id],
  );
  return <SortableContext items={items} strategy={rectSortingStrategy}>{children}</SortableContext>;
}

function DragItem({ id, label, children }: { id: string; label: string; children: (d: TileDragRender | null) => ReactNode }) {
  const m = useMessages();
  const g = useContext(GridCtx);
  const area = useContext(AreaCtx);
  const key = g?.key ?? '';
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: `${SOURCE}${key}:${id}`,
    // Without onReorder the tiles are not places to drop on: only targets are.
    disabled: !g ? true : g.sortable ? false : { droppable: true },
  });
  // The copy under the pointer renders the same tile, in its overlay state.
  const renders = g?.renders;
  useEffect(() => {
    if (!renders) return;
    renders.set(id, () => children({ ref: noRef, props: {}, state: 'overlay' }));
    return () => { renders.delete(id); };
  });
  if (!g) return children(null);
  const active = area?.active;
  const riding = !!active && active.source === key && active.payload.ids.includes(id);
  const index = g.order.indexOf(id);
  const style = {
    ...(transform ? { transform: `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)` } : null),
    ...(transition ? { transition } : null),
    // A saved order that the data doesn't show yet: grid items follow `order`.
    ...(g.pending && index >= 0 ? { order: index } : null),
  };
  const render: TileDragRender = {
    ref: (el) => { setNodeRef(el); setActivatorNodeRef(el); },
    props: { ...attributes, ...listeners, style, 'aria-roledescription': m.movableTile, 'aria-label': label } as TileDragRender['props'],
    state: isDragging || (riding && id === active.id) ? 'placeholder' : riding ? 'carried' : undefined,
  };
  return children(render);
}

const noRef = () => {};

/**
 * Makes an element a place tiles can be dropped on: spread the result on a RailItem (it lights up), or use DropZone
 * for any other area. `accepts` says which payloads it takes (by `type`); `onDrop` gets the dragged ids.
 * Must be inside the same DragArea as the grids.
 */
export function useDropTarget({ id, label, accepts, onDrop }: { id: string; label: string; accepts?: (payload: DragPayload) => boolean; onDrop: (payload: DragPayload) => void | Promise<void> }) {
  const area = useContext(AreaCtx);
  const targets = area?.targets;
  const latest = useRef<Target>({ label, accepts, onDrop });
  useEffect(() => { latest.current = { label, accepts, onDrop }; });
  useEffect(() => {
    if (!targets) return;
    targets.set(id, {
      get label() { return latest.current.label; },
      accepts: (p) => latest.current.accepts?.(p) ?? true,
      onDrop: (p) => latest.current.onDrop(p),
    });
    return () => { targets.delete(id); };
  }, [targets, id]);
  const payload = area?.active?.payload;
  const takes = !!payload && (accepts ? accepts(payload) : true);
  const { setNodeRef, isOver } = useDroppable({ id: `${TARGET}${id}`, disabled: !takes });
  const state: DropState | undefined = !payload ? undefined : !takes ? 'blocked' : isOver ? 'over' : 'ready';
  return { ref: setNodeRef, 'data-drop': state };
}

type DropZoneOwn = { id: string; label: string; accepts?: (payload: DragPayload) => boolean; onDrop: (payload: DragPayload) => void | Promise<void>; className?: string; children: ReactNode };

/** An area tiles can be dropped on (a tab, a folder, a sidebar group): outlined while it can take what is held, filled under it. */
export function DropZone({ id, label, accepts, onDrop, className, children, ...rest }: DropZoneOwn & RootProps<'div', DropZoneOwn>) {
  const drop = useDropTarget({ id, label, accepts, onDrop });
  return <div {...rest} {...drop} className={cx('pv-drop-target pv-drop-zone', className)} data-pv="drop-zone">{children}</div>;
}

/** The new order after moving `moved` (in their order) to where `over` is; null when nothing changes. */
export function reorder(ids: readonly string[], moved: readonly string[], over: string): string[] | null {
  if (moved.includes(over)) return null;
  const set = new Set(moved);
  const from = ids.indexOf(moved[0]!);
  const to = ids.indexOf(over);
  if (from < 0 || to < 0) return null;
  const rest = ids.filter((x) => !set.has(x));
  const at = rest.indexOf(over) + (from < to ? 1 : 0);
  const next = [...rest.slice(0, at), ...moved.filter((x) => ids.includes(x)), ...rest.slice(at)];
  return next.every((x, i) => x === ids[i]) ? null : next;
}
