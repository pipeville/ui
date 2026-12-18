import {
  closestCorners, DndContext, pointerWithin, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
  type Announcements, type CollisionDetection, type DragEndEvent, type DragStartEvent, type DropAnimation,
} from '@dnd-kit/core';
import { useMemo, useState, type ReactNode } from 'react';
import { cx } from '../provider.js';

export interface BoardColumn<C extends string = string> {
  id: C;
  /** The column's name, for screen readers and drag announcements. */
  title: string;
  /** What shows at the top: a pill, a count, a total. The title in plain text when left out. */
  header?: ReactNode;
  /** Shown in an empty column (what belongs there). */
  empty?: ReactNode;
}

/** What `renderItem` gets: `dragging` while the card is held (render the overlay copy), `placeholder` for the slot it left. */
export interface BoardItemState { dragging: boolean; placeholder: boolean }

export interface BoardProps<T, C extends string> {
  columns: BoardColumn<C>[];
  items: T[];
  getId: (item: T) => string;
  getColumn: (item: T) => C;
  /** A short name for the item, for drag announcements ("Moved Website to Proposal"). */
  getLabel: (item: T) => string;
  renderItem: (item: T, state: BoardItemState) => ReactNode;
  /**
   * Called when a card is dropped on another column. The card moves at once and stays there while this
   * runs; resolve once `items` shows the move (after a refetch), or throw/reject and the card goes back.
   */
  onMove: (item: T, to: C) => void | Promise<void>;
  /** Columns the item may not go to are dimmed while it's held and don't accept it. */
  canMove?: (item: T, to: C) => boolean;
  /** Accessible name of the board, e.g. "Pipeline". */
  label: string;
  className?: string;
}

/**
 * Columns of cards that can be moved between columns by drag and drop: a pipeline, a status board.
 *
 * Pick a card up with the mouse (it lifts after a few pixels, so clicks and links inside still work), a
 * long press on touch screens,
 * or with the keyboard (focus the card, Space to lift, arrows to move, Space to drop, Escape to cancel).
 * The dropped card moves straight away while `onMove` saves; a failed save puts it back. Cards keep
 * whatever order `items` has within a column.
 */
export function Board<T, C extends string>({ columns, items, getId, getColumn, getLabel, renderItem, onMove, canMove, label, className }: BoardProps<T, C>) {
  // Moves that are saving: item id -> column. The card shows there until `onMove` settles.
  const [pending, setPending] = useState<Record<string, C>>({});
  const [active, setActive] = useState<string | null>(null);
  // Mouse: lifts after 6px, so clicks still click. Touch: lifts after a short press, so a swipe still scrolls the board.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const byId = useMemo(() => new Map(items.map((it) => [getId(it), it])), [items, getId]);
  const colOf = (it: T) => pending[getId(it)] ?? getColumn(it);
  const activeItem = active ? byId.get(active) : undefined;
  const titleOf = (id: unknown) => columns.find((c) => c.id === id)?.title ?? String(id);
  const allowed = (it: T, to: C) => to !== colOf(it) && (canMove ? canMove(it, to) : true);

  const onDragStart = (e: DragStartEvent) => setActive(String(e.active.id));
  const onDragEnd = async (e: DragEndEvent) => {
    setActive(null);
    const it = byId.get(String(e.active.id));
    const to = e.over?.id as C | undefined;
    if (!it || !to || !allowed(it, to)) return;
    const id = getId(it);
    setPending((p) => ({ ...p, [id]: to }));
    try {
      await onMove(it, to);
    } catch {
      // The card goes back: the data never changed.
    } finally {
      setPending((p) => {
        const { [id]: _, ...rest } = p;
        return rest as Record<string, C>;
      });
    }
  };

  const announcements: Announcements = {
    onDragStart: ({ active: a }) => `Picked up ${labelOf(a.id)}.`,
    onDragOver: ({ active: a, over }) => (over ? `${labelOf(a.id)} is over ${titleOf(over.id)}.` : `${labelOf(a.id)} is not over a column.`),
    onDragEnd: ({ active: a, over }) => (over ? `Moved ${labelOf(a.id)} to ${titleOf(over.id)}.` : `${labelOf(a.id)} was dropped back.`),
    onDragCancel: ({ active: a }) => `Cancelled. ${labelOf(a.id)} stays where it was.`,
  };
  function labelOf(id: unknown) {
    const it = byId.get(String(id));
    return it ? getLabel(it) : 'The card';
  }

  return (
    <DndContext sensors={sensors} collisionDetection={collision} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActive(null)}
      accessibility={{ announcements, screenReaderInstructions: { draggable: 'To move this card, press Space or Enter. Use the arrow keys to move it to another column, Space or Enter to drop it, Escape to cancel.' } }}>
      <div className={cx('pv-board', className)} data-pv="board" data-state={active ? 'dragging' : undefined} role="list" aria-label={label}>
        {columns.map((col) => {
          const colItems = items.filter((it) => colOf(it) === col.id);
          return (
            <BoardColumnView key={col.id} col={col} accepts={activeItem ? allowed(activeItem, col.id) : true} held={!!activeItem} home={!!activeItem && colOf(activeItem) === col.id}>
              {colItems.map((it) => <BoardCard key={getId(it)} id={getId(it)} label={getLabel(it)}>{(dragging) => renderItem(it, { dragging: false, placeholder: dragging })}</BoardCard>)}
              {!colItems.length && col.empty ? <div className="pv-board-empty" data-part="empty">{col.empty}</div> : null}
            </BoardColumnView>
          );
        })}
        {/* Inside the board, so the lifted card inherits the board's tokens (and any app's overrides of them). */}
        <DragOverlay dropAnimation={dropAnimation}>
          {activeItem ? <div className="pv-board-card pv-board-card-overlay" data-part="card" data-state="dragging">{renderItem(activeItem, { dragging: true, placeholder: false })}</div> : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

/** The column under the pointer; with the keyboard (no pointer), the column whose corners are nearest. */
const collision: CollisionDetection = (args) => (args.pointerCoordinates ? pointerWithin(args) : closestCorners(args));

const dropAnimation: DropAnimation = { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

function BoardColumnView({ col, accepts, held, home, children }: { col: BoardColumn; accepts: boolean; held: boolean; home: boolean; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id, disabled: !accepts });
  const state = isOver && accepts ? 'over' : held && !accepts && !home ? 'blocked' : undefined;
  return (
    <section ref={setNodeRef} className="pv-board-col" data-part="column" data-state={state} role="listitem" aria-label={col.title}>
      <div className="pv-board-head" data-part="column-head">{col.header ?? <span className="pv-board-title">{col.title}</span>}</div>
      <div className="pv-board-cards" data-part="cards">{children}</div>
    </section>
  );
}

function BoardCard({ id, label, children }: { id: string; label: string; children: (dragging: boolean) => ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useDraggable({ id });
  // The card itself is the keyboard handle, so Enter on a link or menu inside it still does what it says.
  const ref = (el: HTMLDivElement | null) => {
    setNodeRef(el);
    setActivatorNodeRef(el);
  };
  return (
    <div ref={ref} className="pv-board-card" data-part="card" data-state={isDragging ? 'placeholder' : undefined} {...attributes} {...listeners}
      aria-roledescription="Movable card" aria-label={label}>
      {children(isDragging)}
    </div>
  );
}
